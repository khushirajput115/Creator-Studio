import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import {
  channelProfilesTable,
  scriptsTable,
  ideasTable,
  dealsTable,
  checklistsTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  AiGenerateBody,
  AiGenerateResponse,
  GetChannelResponse,
  UpdateChannelBody,
  UpdateChannelResponse,
  CreateScriptBody,
  DeleteScriptParams,
  DeleteScriptResponse,
  CreateIdeaBody,
  DeleteIdeaParams,
  DeleteIdeaResponse,
  CreateDealBody,
  DeleteDealParams,
  DeleteDealResponse,
  UpdateChecklistBody,
  UpdateChecklistResponse,
  GetCreatorStatsResponse,
  ListScriptsResponse,
  ListIdeasResponse,
  ListDealsResponse,
  GetChecklistResponse,
} from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

function requireAuth(req: Request, res: Response): string | null {
  if (!req.isAuthenticated() || !req.user) {
    res.status(401).json({ error: "Unauthorized" });
    return null;
  }
  return req.user.id;
}

const AI_PROMPTS: Record<string, (params: Record<string, string>) => string> = {
  script: (p) =>
    `You are a professional YouTube script writer. Write a complete, engaging YouTube script for a video titled "${p.title || "Untitled"}" about "${p.topic || "general topic"}". Tone: ${p.tone || "conversational"}. Channel niche: ${p.niche || "general"}. Write a full script with intro hook, main content sections, and outro CTA. Format with clear section headers.`,
  seo: (p) =>
    `You are a YouTube SEO expert. For a video about "${p.topic || "general topic"}" in the "${p.niche || "general"}" niche, provide:
1. 5 optimized video title options (include keyword)
2. An SEO-optimized description (150-200 words with keyword)
3. 15 relevant hashtags/tags
Format each section clearly.`,
  hook: (p) =>
    `You are a YouTube hook writing expert. Write 5 different powerful opening hooks (first 30 seconds) for a video about "${p.topic || "general topic"}". Each hook should immediately grab attention. Include: question hook, shocking stat hook, story hook, bold statement hook, and curiosity gap hook.`,
  thumb: (p) =>
    `You are a YouTube thumbnail design expert. Suggest 5 specific thumbnail concepts for a video about "${p.topic || "general topic"}". For each concept describe: the main visual element, text overlay (max 5 words), color scheme, and emotional appeal. Be very specific and actionable.`,
  reply: (p) =>
    `You are helping a YouTube creator respond to comments professionally and engagingly. Here are some comments on their video about "${p.topic || "general topic"}":

${p.comments || "No comments provided"}

Write thoughtful, friendly replies to each comment that build community and encourage engagement. Keep replies concise (1-3 sentences).`,
};

router.post("/ai/generate", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = AiGenerateBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { tool, params } = parsed.data;
  const promptFn = AI_PROMPTS[tool];
  if (!promptFn) {
    res.status(400).json({ error: "Unknown tool" });
    return;
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: promptFn(params) }],
      max_tokens: 1500,
    });

    const content = completion.choices[0]?.message?.content ?? "";
    res.json(AiGenerateResponse.parse({ content }));
  } catch (err) {
    req.log.error({ err }, "AI generation error");
    res.status(500).json({ error: "AI generation failed" });
  }
});

router.get("/channel", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const [profile] = await db
    .select()
    .from(channelProfilesTable)
    .where(eq(channelProfilesTable.userId, userId))
    .limit(1);

  res.json(
    GetChannelResponse.parse(
      profile ?? { name: "", niche: "", subs: "", freq: "1 video/week" }
    )
  );
});

router.put("/channel", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = UpdateChannelBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }

  const data = parsed.data;
  const [existing] = await db
    .select()
    .from(channelProfilesTable)
    .where(eq(channelProfilesTable.userId, userId))
    .limit(1);

  let profile;
  if (existing) {
    [profile] = await db
      .update(channelProfilesTable)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(channelProfilesTable.userId, userId))
      .returning();
  } else {
    [profile] = await db
      .insert(channelProfilesTable)
      .values({ userId, name: "", niche: "", subs: "", freq: "1 video/week", ...data })
      .returning();
  }

  res.json(UpdateChannelResponse.parse(profile!));
});

router.get("/scripts", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const scripts = await db
    .select()
    .from(scriptsTable)
    .where(eq(scriptsTable.userId, userId))
    .orderBy(scriptsTable.createdAt);

  res.json(
    ListScriptsResponse.parse({
      scripts: scripts.map((s) => ({
        id: s.id,
        title: s.title,
        topic: s.topic,
        tone: s.tone,
        content: s.content,
        date: s.date,
      })),
    })
  );
});

router.post("/scripts", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = CreateScriptBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }

  const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const [script] = await db
    .insert(scriptsTable)
    .values({ userId, ...parsed.data, date: today })
    .returning();

  res.status(201).json({ id: script!.id });
});

router.delete("/scripts/:id", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = DeleteScriptParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }

  await db
    .delete(scriptsTable)
    .where(eq(scriptsTable.id, parsed.data.id));

  res.json(DeleteScriptResponse.parse({ success: true }));
});

router.get("/ideas", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const ideas = await db
    .select()
    .from(ideasTable)
    .where(eq(ideasTable.userId, userId))
    .orderBy(ideasTable.createdAt);

  res.json(
    ListIdeasResponse.parse({
      ideas: ideas.map((i) => ({
        id: i.id,
        title: i.title,
        format: i.format,
        note: i.note,
        date: i.date,
      })),
    })
  );
});

router.post("/ideas", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = CreateIdeaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }

  const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const [idea] = await db
    .insert(ideasTable)
    .values({ userId, ...parsed.data, note: parsed.data.note ?? "", date: today })
    .returning();

  res.status(201).json({ id: idea!.id });
});

router.delete("/ideas/:id", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = DeleteIdeaParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }

  await db
    .delete(ideasTable)
    .where(eq(ideasTable.id, parsed.data.id));

  res.json(DeleteIdeaResponse.parse({ success: true }));
});

router.get("/deals", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const deals = await db
    .select()
    .from(dealsTable)
    .where(eq(dealsTable.userId, userId))
    .orderBy(dealsTable.createdAt);

  res.json(
    ListDealsResponse.parse({
      deals: deals.map((d) => ({
        id: d.id,
        brand: d.brand,
        amount: d.amount || undefined,
        type: d.type,
        status: d.status,
        notes: d.notes || undefined,
        date: d.date,
      })),
    })
  );
});

router.post("/deals", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = CreateDealBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }

  const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const [deal] = await db
    .insert(dealsTable)
    .values({
      userId,
      brand: parsed.data.brand,
      amount: parsed.data.amount ?? "",
      type: parsed.data.type,
      status: parsed.data.status,
      notes: parsed.data.notes ?? "",
      date: today,
    })
    .returning();

  res.status(201).json({ id: deal!.id });
});

router.delete("/deals/:id", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = DeleteDealParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }

  await db
    .delete(dealsTable)
    .where(eq(dealsTable.id, parsed.data.id));

  res.json(DeleteDealResponse.parse({ success: true }));
});

router.get("/checklist", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const [row] = await db
    .select()
    .from(checklistsTable)
    .where(eq(checklistsTable.userId, userId))
    .limit(1);

  const checks = row ? (JSON.parse(row.checks) as boolean[]) : Array(10).fill(false);
  res.json(GetChecklistResponse.parse({ checks }));
});

router.put("/checklist", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = UpdateChecklistBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }

  const checksJson = JSON.stringify(parsed.data.checks);
  const [existing] = await db
    .select()
    .from(checklistsTable)
    .where(eq(checklistsTable.userId, userId))
    .limit(1);

  if (existing) {
    await db
      .update(checklistsTable)
      .set({ checks: checksJson, updatedAt: new Date() })
      .where(eq(checklistsTable.userId, userId));
  } else {
    await db
      .insert(checklistsTable)
      .values({ userId, checks: checksJson });
  }

  res.json(UpdateChecklistResponse.parse({ checks: parsed.data.checks }));
});

router.get("/stats", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const [scripts, ideas, deals, checklist] = await Promise.all([
    db.select().from(scriptsTable).where(eq(scriptsTable.userId, userId)),
    db.select().from(ideasTable).where(eq(ideasTable.userId, userId)),
    db.select().from(dealsTable).where(eq(dealsTable.userId, userId)),
    db.select().from(checklistsTable).where(eq(checklistsTable.userId, userId)).limit(1),
  ]);

  let checklistPct = 0;
  if (checklist[0]) {
    const checks = JSON.parse(checklist[0].checks) as boolean[];
    checklistPct = checks.length > 0 ? Math.round((checks.filter(Boolean).length / checks.length) * 100) : 0;
  }

  res.json(
    GetCreatorStatsResponse.parse({
      scriptCount: scripts.length,
      ideaCount: ideas.length,
      dealCount: deals.length,
      checklistPct,
    })
  );
});

export default router;

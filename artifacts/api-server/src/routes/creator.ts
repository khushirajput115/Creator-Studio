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
  UpdateDealBody,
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

function getLangInstruction(langStyle?: string): string {
  switch (langStyle) {
    case "hinglish":
      return `LANGUAGE STYLE — HINGLISH (MANDATORY):
Write the entire script in Hinglish — a natural, casual mix of Hindi and English exactly like popular Indian YouTubers speak.
Rules:
- Mix Hindi and English in every paragraph. Example: "Arre yaar, aaj main tumhe ek cheez bataunga jo seriously life-changing hai!"
- Use casual Hindi words naturally: arre, yaar, bhai, suno, dekho, matlab, seedha baat, kya baat hai, sahi keh raha hoon, bilkul, aisa karo, toh phir, actually, basically, seriously, right?
- Opening hook MUST start in Hinglish e.g. "Arre yaar, sun…" or "Bhai, ye video dekh liya toh..."
- Keep it warm, desi, and conversational — like talking to a dost
- Sprinkle in: "matlab", "literally", "sach mein", "no way yaar", "bhai seriously"`;

    case "genz":
      return `LANGUAGE STYLE — GEN-Z DESI (MANDATORY):
Write in full Gen-Z Indian slang. Sound like a young Indian creator who is extremely online.
Rules:
- Use Gen-Z terms heavily: no cap, literally, it's giving, slay, bestie, lowkey, highkey, vibe check, main character energy, rent free, understood the assignment, we don't talk about that, periodt
- Mix with desi flavour: "no cap yaar", "bhai this is lowkey fire", "it's giving main character energy ngl", "understood the assignment fr fr"
- Reactions: "bro what??", "ok but hear me out", "not me actually doing this", "the way I—"
- Opening MUST be Gen-Z: "Ok bestie so here's the thing…" or "No cap, this changed everything for me…"
- Casual, punchy, energetic — like a Instagram reel come to life`;

    default:
      return `LANGUAGE STYLE: Write in clear, professional Standard English. Engaging and natural, suitable for a global YouTube audience.`;
  }
}

const AI_PROMPTS: Record<string, (params: Record<string, string>) => string> = {
  script: (p) => {
    const langInstruction = getLangInstruction(p.langStyle);
    return `You are a top Indian YouTube script writer who writes for viral channels.

${langInstruction}

Write a COMPLETE, engaging YouTube script for:
- Video Title: "${p.title || "Untitled"}"
- Topic: "${p.topic || "general topic"}"
- Tone: ${p.tone || "conversational"}
- Channel Niche: ${p.niche || "general"}

SCRIPT STRUCTURE (use these exact section headers):
[HOOK] — First 15-30 seconds. Start with something that GRABS attention instantly.
[INTRO] — Brief intro, who you are, what this video is about (30-45 sec)
[MAIN CONTENT] — 3-5 key points/sections with clear subheadings
[STORY/EXAMPLE] — A relatable story or real example to drive the point home
[CTA] — Call to action: like, subscribe, comment prompt
[OUTRO] — Warm sign-off

Make it feel natural when spoken aloud. Include audience engagement cues like (pause), (look at camera), (show on screen) where helpful.`;
  },

  seo: (p) =>
    `You are a YouTube SEO expert specialising in Indian and global creators. For a video about "${p.topic || "general topic"}" in the "${p.niche || "general"}" niche, provide:

1. TITLE OPTIONS (5 options)
   - Mix clickbait + keyword + curiosity gap
   - Include numbers where relevant
   - One should be Hinglish-friendly

2. DESCRIPTION (150-200 words)
   - First 2 lines must contain the main keyword (shows in search preview)
   - Natural keyword placement
   - Include timestamps placeholder: 0:00 Intro, etc.
   - End with subscribe CTA

3. TAGS (20 tags)
   - Mix broad + specific + long-tail keywords
   - Include 2-3 Hinglish/Indian angle tags

Format each section with a clear header.`,

  hook: (p) =>
    `You are a YouTube hook expert for Indian creators. Write 5 powerful opening hooks for a video about "${p.topic || "general topic"}".

Each hook = first 20-30 seconds. Make them feel natural to speak.

1. 🤯 SHOCKING FACT HOOK — Start with a surprising statistic or fact
2. ❓ QUESTION HOOK — Ask a question the viewer desperately wants answered
3. 📖 STORY HOOK — "So there I was…" — personal mini-story opening
4. 🔥 BOLD CLAIM HOOK — Make a controversial or bold statement
5. 🇮🇳 HINGLISH HOOK — Write this one fully in Hinglish e.g. "Arre yaar, ye sun ke tum shocked ho jaoge…"

For each hook: write the full 20-30 second script, not just a title.`,

  thumb: (p) =>
    `You are a YouTube thumbnail expert who knows what gets clicks from Indian and global audiences. Suggest 5 specific thumbnail concepts for a video about "${p.topic || "general topic"}".

For each concept provide:
🎨 VISUAL: What is the main image/scene
📝 TEXT OVERLAY: Exact text (max 5 bold words) — make it punchy
🎨 COLOURS: Specific colour palette (e.g. red + black + white)
😮 EMOTION: What emotion should the creator's face show
💡 WHY IT WORKS: One sentence on why this will get clicks

Make concepts 4 and 5 have a Desi/Indian cultural angle that resonates with Indian audiences.`,

  reply: (p) =>
    `You are a warm, friendly community manager for a YouTube creator whose video is about "${p.topic || "general topic"}".

Here are the comments:
${p.comments || "No comments provided"}

Write a natural, engaging reply to EACH comment. Rules:
- Number each reply to match the comment order
- Keep replies 1-3 sentences
- Sound genuine, not copy-paste robotic
- Ask a follow-up question in at least 2 replies to boost engagement
- For appreciation comments: be warm, specific, not just "Thanks!"
- Mix in occasional Hinglish for desi commenters if the comment feels Indian
- Sign off creatively, not just "Thanks for watching"`,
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

router.patch("/deals/:id", async (req: Request, res: Response) => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const dealId = req.params["id"] as string;
  const parsed = UpdateDealBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body" });
    return;
  }

  const updates: Partial<{
    brand: string;
    amount: string;
    type: string;
    status: string;
    notes: string;
  }> = {};
  if (parsed.data.brand !== undefined) updates.brand = parsed.data.brand;
  if (parsed.data.amount !== undefined) updates.amount = parsed.data.amount;
  if (parsed.data.type !== undefined) updates.type = parsed.data.type;
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.notes !== undefined) updates.notes = parsed.data.notes;

  const [deal] = await db
    .update(dealsTable)
    .set(updates)
    .where(eq(dealsTable.id, dealId))
    .returning();

  if (!deal) {
    res.status(404).json({ error: "Deal not found" });
    return;
  }

  res.json({
    id: deal.id,
    brand: deal.brand,
    amount: deal.amount || undefined,
    type: deal.type,
    status: deal.status,
    notes: deal.notes || undefined,
    date: deal.date,
  });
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

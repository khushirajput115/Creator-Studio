import { useState } from "react";
import { useAiGenerate, useCreateScript, useGetChannel } from "@workspace/api-client-react";
import { useAuth } from "@workspace/replit-auth-web";
import { useQueryClient } from "@tanstack/react-query";
import AiToolLayout from "@/components/AiToolLayout";

const TONES = ["Conversational", "Educational", "Entertaining", "Inspirational", "Humorous", "Story-driven"];

const LANG_STYLES = [
  {
    id: "english",
    label: "Standard English",
    emoji: "🇬🇧",
    desc: "Clean, professional English",
  },
  {
    id: "hinglish",
    label: "Hinglish",
    emoji: "🇮🇳",
    desc: "Hindi + English mix — arre yaar, bhai, suno",
  },
  {
    id: "genz",
    label: "Gen-Z Desi",
    emoji: "🔥",
    desc: "Slangy, no cap, literally, it's giving vibes",
  },
];

export default function ScriptWriter() {
  const [mode, setMode] = useState<"ai" | "manual">("ai");
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("Conversational");
  const [langStyle, setLangStyle] = useState("hinglish");
  const [result, setResult] = useState("");
  const [saved, setSaved] = useState(false);
  const { data: channel } = useGetChannel();
  const { isAuthenticated, login } = useAuth();
  const aiGenerate = useAiGenerate();
  const createScript = useCreateScript();
  const qc = useQueryClient();

  async function generate() {
    setSaved(false);
    setResult("");
    const res = await aiGenerate.mutateAsync({
      data: {
        tool: "script",
        params: { title, topic, tone, niche: channel?.niche ?? "", langStyle },
      },
    });
    setResult(res.content);
  }

  async function saveScript() {
    if (!result) return;
    if (!isAuthenticated) { login(); return; }
    await createScript.mutateAsync({
      data: { title: title || "Untitled", topic, tone, content: result },
    });
    qc.invalidateQueries({ queryKey: ["/api/scripts"] });
    setSaved(true);
  }

  return (
    <AiToolLayout icon="✍️" title="Script Writer" desc="AI writes your full YouTube script — or write it yourself">
      {/* Mode toggle */}
      <div className="flex bg-muted rounded-xl p-1 mb-6 w-fit">
        {(["ai", "manual"] as const).map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              mode === m ? "gradient-bg text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {m === "ai" ? "✨ AI Write" : "✏️ Write Yourself"}
          </button>
        ))}
      </div>

      {mode === "ai" ? (
        <div className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Video Title</label>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. 5 Habits That Changed My Life"
                className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Main Topic</label>
              <input
                value={topic}
                onChange={e => setTopic(e.target.value)}
                placeholder="e.g. Morning productivity routine"
                className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>

          {/* Language Style */}
          <div>
            <label className="text-sm font-medium text-foreground block mb-2">Script Language Style</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {LANG_STYLES.map(ls => (
                <button
                  key={ls.id}
                  onClick={() => setLangStyle(ls.id)}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all ${
                    langStyle === ls.id
                      ? "border-primary bg-primary/10 shadow-sm"
                      : "border-card-border bg-background hover:border-primary/40"
                  }`}
                >
                  <span className="text-xl shrink-0 mt-0.5">{ls.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-bold ${langStyle === ls.id ? "text-primary" : "text-foreground"}`}>
                      {ls.label}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5 leading-snug">{ls.desc}</div>
                  </div>
                  {langStyle === ls.id && (
                    <span className="ml-auto shrink-0 text-primary text-xs font-bold">✓</span>
                  )}
                </button>
              ))}
            </div>
            {langStyle === "hinglish" && (
              <p className="text-xs text-primary/80 mt-2 ml-1">
                ✨ Writes like: "Arre yaar, aaj main tumhe bataunga…", "bhai seriously listen…"
              </p>
            )}
            {langStyle === "genz" && (
              <p className="text-xs text-primary/80 mt-2 ml-1">
                🔥 Writes like: "No cap, this is literally the best thing…", "it's giving main character energy"
              </p>
            )}
          </div>

          {/* Tone */}
          <div>
            <label className="text-sm font-medium text-foreground block mb-2">Tone</label>
            <div className="flex flex-wrap gap-2">
              {TONES.map(t => (
                <button
                  key={t}
                  onClick={() => setTone(t)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    tone === t ? "gradient-bg text-white" : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={generate}
            disabled={!topic || aiGenerate.isPending}
            className="gradient-bg text-white font-bold px-6 py-3 rounded-xl glow hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {aiGenerate.isPending ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Generating your script…
              </>
            ) : "✨ Generate Script"}
          </button>

          {result && (
            <div className="bg-background border border-card-border rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 border-b border-card-border bg-card flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">Generated Script</span>
                  <span className="text-xs bg-primary/15 text-primary px-2 py-0.5 rounded-md font-medium">
                    {LANG_STYLES.find(l => l.id === langStyle)?.emoji}{" "}
                    {LANG_STYLES.find(l => l.id === langStyle)?.label}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => navigator.clipboard.writeText(result)}
                    className="text-xs bg-muted hover:bg-primary/20 text-muted-foreground hover:text-primary px-3 py-1.5 rounded-lg transition-colors font-medium"
                  >
                    Copy
                  </button>
                  <button
                    onClick={saveScript}
                    disabled={createScript.isPending || saved}
                    className="text-xs gradient-bg text-white px-3 py-1.5 rounded-lg font-medium disabled:opacity-60 flex items-center gap-1"
                  >
                    {saved
                      ? "✓ Saved"
                      : createScript.isPending
                      ? "Saving…"
                      : isAuthenticated
                      ? "💾 Save to Library"
                      : "🔐 Sign in to Save"}
                  </button>
                </div>
              </div>
              <div className="p-5 max-h-[520px] overflow-y-auto">
                <pre className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed font-sans">{result}</pre>
              </div>
            </div>
          )}
        </div>
      ) : (
        <ManualWriter />
      )}
    </AiToolLayout>
  );
}

function ManualWriter() {
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("Conversational");
  const [content, setContent] = useState("");
  const [saved, setSaved] = useState(false);
  const { isAuthenticated, login } = useAuth();
  const createScript = useCreateScript();
  const qc = useQueryClient();
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  async function save() {
    if (!content.trim()) return;
    if (!isAuthenticated) { login(); return; }
    await createScript.mutateAsync({ data: { title: title || "Untitled", topic, tone, content } });
    qc.invalidateQueries({ queryKey: ["/api/scripts"] });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-foreground block mb-1.5">Title</label>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Video title"
            className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-foreground block mb-1.5">Topic</label>
          <input
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="Video topic"
            className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
          />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-foreground block mb-2">Tone</label>
        <div className="flex flex-wrap gap-2">
          {TONES.map(t => (
            <button key={t} onClick={() => setTone(t)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${tone === t ? "gradient-bg text-white" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-sm font-medium text-foreground">Your Script</label>
          <span className="text-xs text-muted-foreground">{wordCount} words</span>
        </div>
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder={`Start writing your script here…\n\nTip: Use [HOOK], [INTRO], [MAIN], [OUTRO] as section markers.`}
          rows={18}
          className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors resize-none font-sans leading-relaxed"
        />
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        <button
          onClick={() => navigator.clipboard.writeText(content)}
          disabled={!content.trim()}
          className="bg-card border border-card-border text-foreground px-5 py-2.5 rounded-xl text-sm font-medium hover:border-primary transition-colors disabled:opacity-40"
        >
          Copy
        </button>
        <button
          onClick={save}
          disabled={!content.trim() || createScript.isPending}
          className="gradient-bg text-white font-bold px-6 py-2.5 rounded-xl glow hover:opacity-90 transition-all disabled:opacity-40 flex items-center gap-2"
        >
          {saved
            ? "✓ Saved to Library!"
            : createScript.isPending
            ? "Saving…"
            : isAuthenticated
            ? "💾 Save to Library"
            : "🔐 Sign in to Save"}
        </button>
        {saved && (
          <span className="text-xs text-green-400 font-medium">Find it in Scripts Library →</span>
        )}
      </div>
    </div>
  );
}

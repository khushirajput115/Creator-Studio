import { useState } from "react";
import { useAiGenerate, useGetChannel } from "@workspace/api-client-react";
import AiToolLayout from "@/components/AiToolLayout";

const HOOK_EMOJIS = ["🤯", "❓", "📖", "🔥", "🇮🇳"];
const HOOK_LABELS = ["Shocking Fact", "Question", "Story", "Bold Claim", "Hinglish"];

function parseHooks(text: string): string[] {
  const byNumber = text.split(/\n(?=\d+[\.)]\s)/).map(s => s.trim()).filter(Boolean);
  if (byNumber.length >= 3) return byNumber;
  const byBlank = text.split(/\n\n+/).map(s => s.trim()).filter(Boolean);
  if (byBlank.length >= 2) return byBlank;
  return [text];
}

export default function HookGenerator() {
  const [topic, setTopic] = useState("");
  const [hooks, setHooks] = useState<string[]>([]);
  const [copied, setCopied] = useState<number | null>(null);
  const { data: channel } = useGetChannel();
  const aiGenerate = useAiGenerate();

  async function generate() {
    setHooks([]);
    const res = await aiGenerate.mutateAsync({
      data: { tool: "hook", params: { topic, niche: channel?.niche ?? "" } },
    });
    setHooks(parseHooks(res.content));
  }

  function copy(text: string, i: number) {
    navigator.clipboard.writeText(text);
    setCopied(i);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <AiToolLayout icon="🎣" title="Hook Generator" desc="5 powerful opening hooks that grab viewers in the first 30 seconds">
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground block mb-1.5">Video Topic</label>
          <input
            value={topic}
            onChange={e => setTopic(e.target.value)}
            onKeyDown={e => e.key === "Enter" && topic && !aiGenerate.isPending && generate()}
            placeholder="e.g. Why most people fail at fitness"
            className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
          />
        </div>

        <button
          onClick={generate}
          disabled={!topic || aiGenerate.isPending}
          className="gradient-bg text-white font-bold px-6 py-3 rounded-xl glow hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {aiGenerate.isPending ? (
            <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Generating Hooks…</>
          ) : "🎣 Generate 5 Hooks"}
        </button>

        {hooks.length > 0 && (
          <div className="space-y-3">
            {hooks.map((hook, i) => (
              <div
                key={i}
                className="bg-background border border-card-border rounded-2xl overflow-hidden hover:border-primary/30 transition-colors"
              >
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-card-border bg-muted/30">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{HOOK_EMOJIS[i] ?? "💡"}</span>
                    <span className="text-xs font-bold text-foreground">
                      Hook {i + 1}{HOOK_LABELS[i] ? ` — ${HOOK_LABELS[i]}` : ""}
                    </span>
                  </div>
                  <button
                    onClick={() => copy(hook, i)}
                    className="text-xs bg-muted hover:bg-primary/20 text-muted-foreground hover:text-primary px-2.5 py-1 rounded-lg transition-colors font-medium"
                  >
                    {copied === i ? "✓ Copied" : "Copy"}
                  </button>
                </div>
                <div className="px-4 py-3">
                  <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">{hook.replace(/^\d+[\.)]\s*/, "").trim()}</p>
                </div>
              </div>
            ))}
            <button
              onClick={() => navigator.clipboard.writeText(hooks.join("\n\n---\n\n"))}
              className="text-xs bg-muted hover:bg-primary/20 text-muted-foreground hover:text-primary px-4 py-2 rounded-xl transition-colors font-medium w-full"
            >
              Copy All Hooks
            </button>
          </div>
        )}
      </div>
    </AiToolLayout>
  );
}

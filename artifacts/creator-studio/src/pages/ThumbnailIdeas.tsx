import { useState } from "react";
import { useAiGenerate, useGetChannel } from "@workspace/api-client-react";
import AiToolLayout from "@/components/AiToolLayout";

const CONCEPT_COLORS = [
  "from-violet-500 to-purple-600",
  "from-blue-500 to-cyan-500",
  "from-pink-500 to-rose-500",
  "from-orange-500 to-amber-500",
  "from-green-500 to-teal-500",
];

function parseConcepts(text: string): string[] {
  const byEmoji = text.split(/\n(?=🎨\s*VISUAL|\n🎨)/).map(s => s.trim()).filter(Boolean);
  if (byEmoji.length >= 2) return byEmoji;
  const byNumber = text.split(/\n(?=(?:CONCEPT\s*)?\d+[\.)]\s)/i).map(s => s.trim()).filter(Boolean);
  if (byNumber.length >= 2) return byNumber;
  const byBlank = text.split(/\n\n+/).map(s => s.trim()).filter(Boolean);
  if (byBlank.length >= 2) return byBlank;
  return [text];
}

export default function ThumbnailIdeas() {
  const [topic, setTopic] = useState("");
  const [concepts, setConcepts] = useState<string[]>([]);
  const [copied, setCopied] = useState<number | null>(null);
  const { data: channel } = useGetChannel();
  const aiGenerate = useAiGenerate();

  async function generate() {
    setConcepts([]);
    const res = await aiGenerate.mutateAsync({
      data: { tool: "thumb", params: { topic, niche: channel?.niche ?? "" } },
    });
    setConcepts(parseConcepts(res.content));
  }

  function copy(text: string, i: number) {
    navigator.clipboard.writeText(text);
    setCopied(i);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <AiToolLayout icon="🖼️" title="Thumbnail Ideas" desc="5 specific thumbnail concepts with visuals, text overlay, and color details">
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground block mb-1.5">Video Topic</label>
          <input
            value={topic}
            onChange={e => setTopic(e.target.value)}
            onKeyDown={e => e.key === "Enter" && topic && !aiGenerate.isPending && generate()}
            placeholder="e.g. I tried waking up at 4am for 30 days"
            className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
          />
        </div>

        <button
          onClick={generate}
          disabled={!topic || aiGenerate.isPending}
          className="gradient-bg text-white font-bold px-6 py-3 rounded-xl glow hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {aiGenerate.isPending ? (
            <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Generating Ideas…</>
          ) : "🖼️ Generate Thumbnail Ideas"}
        </button>

        {concepts.length > 0 && (
          <div className="space-y-3">
            {concepts.map((concept, i) => (
              <div
                key={i}
                className="bg-background border border-card-border rounded-2xl overflow-hidden hover:border-primary/30 transition-colors"
              >
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-card-border">
                  <div className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${CONCEPT_COLORS[i % CONCEPT_COLORS.length]} flex items-center justify-center text-white text-xs font-bold`}>
                      {i + 1}
                    </div>
                    <span className="text-xs font-bold text-foreground">Concept {i + 1}</span>
                  </div>
                  <button
                    onClick={() => copy(concept, i)}
                    className="text-xs bg-muted hover:bg-primary/20 text-muted-foreground hover:text-primary px-2.5 py-1 rounded-lg transition-colors font-medium"
                  >
                    {copied === i ? "✓ Copied" : "Copy"}
                  </button>
                </div>
                <div className="px-4 py-3">
                  <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                    {concept.replace(/^(?:CONCEPT\s*)?\d+[\.)]\s*/i, "").trim()}
                  </p>
                </div>
              </div>
            ))}
            <button
              onClick={() => navigator.clipboard.writeText(concepts.join("\n\n---\n\n"))}
              className="text-xs bg-muted hover:bg-primary/20 text-muted-foreground hover:text-primary px-4 py-2 rounded-xl transition-colors font-medium w-full"
            >
              Copy All Concepts
            </button>
          </div>
        )}
      </div>
    </AiToolLayout>
  );
}

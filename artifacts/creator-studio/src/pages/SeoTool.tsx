import { useState } from "react";
import { useAiGenerate, useGetChannel } from "@workspace/api-client-react";
import AiToolLayout from "@/components/AiToolLayout";

function parseSeoResult(text: string) {
  const titleMatch = text.match(/TITLE OPTIONS?[\s\S]*?\n([\s\S]*?)(?=\n\d+\.\s*DESCRIPTION|\n\n2\.|\nDESCRIPTION|$)/i);
  const descMatch = text.match(/DESCRIPTION[\s\S]*?\n([\s\S]*?)(?=\n\d+\.\s*TAGS?|\n\nTAGS?|$)/i);
  const tagsMatch = text.match(/TAGS?[\s\S]*?\n([\s\S]*?)$/i);

  const titles = titleMatch?.[1]
    ? titleMatch[1].split("\n").map(l => l.replace(/^[-•*\d.)\s]+/, "").trim()).filter(Boolean)
    : [];
  const description = descMatch?.[1]?.trim() ?? "";
  const tags = tagsMatch?.[1]
    ? tagsMatch[1].split(/[\n,]/).map(t => t.replace(/^[-•*\d.)\s#]+/, "").trim()).filter(Boolean)
    : [];

  return { titles, description, tags, raw: text };
}

export default function SeoTool() {
  const [topic, setTopic] = useState("");
  const [result, setResult] = useState<ReturnType<typeof parseSeoResult> | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const { data: channel } = useGetChannel();
  const aiGenerate = useAiGenerate();

  async function generate() {
    setResult(null);
    const res = await aiGenerate.mutateAsync({
      data: { tool: "seo", params: { topic, niche: channel?.niche ?? "" } },
    });
    setResult(parseSeoResult(res.content));
  }

  function copy(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  const CopyBtn = ({ text, id, label = "Copy" }: { text: string; id: string; label?: string }) => (
    <button
      onClick={() => copy(text, id)}
      className="text-xs bg-muted hover:bg-primary/20 text-muted-foreground hover:text-primary px-2.5 py-1 rounded-lg transition-colors font-medium shrink-0"
    >
      {copied === id ? "✓ Copied" : label}
    </button>
  );

  return (
    <AiToolLayout icon="🔍" title="Title & SEO" desc="Rank-ready titles, descriptions, and tags for your video">
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground block mb-1.5">Video Topic</label>
          <input
            value={topic}
            onChange={e => setTopic(e.target.value)}
            onKeyDown={e => e.key === "Enter" && topic && !aiGenerate.isPending && generate()}
            placeholder="e.g. How to start a YouTube channel in 2025"
            className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
          />
        </div>

        <button
          onClick={generate}
          disabled={!topic || aiGenerate.isPending}
          className="gradient-bg text-white font-bold px-6 py-3 rounded-xl glow hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {aiGenerate.isPending ? (
            <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Generating SEO Package…</>
          ) : "✨ Generate SEO Package"}
        </button>

        {result && (
          <div className="space-y-4 mt-2">
            {/* Title Options */}
            {result.titles.length > 0 && (
              <div className="bg-background border border-card-border rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-card-border">
                  <span className="text-sm font-bold text-foreground">📝 Title Options</span>
                  <CopyBtn text={result.titles.join("\n")} id="all-titles" label="Copy All" />
                </div>
                <div className="divide-y divide-card-border">
                  {result.titles.slice(0, 5).map((title, i) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-3 group hover:bg-muted/30 transition-colors">
                      <span className="text-xs font-bold text-primary/60 w-5 shrink-0">{i + 1}</span>
                      <span className="text-sm text-foreground flex-1">{title}</span>
                      <CopyBtn text={title} id={`title-${i}`} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            {result.description && (
              <div className="bg-background border border-card-border rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-card-border">
                  <span className="text-sm font-bold text-foreground">📄 SEO Description</span>
                  <CopyBtn text={result.description} id="desc" />
                </div>
                <div className="px-4 py-3">
                  <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">{result.description}</p>
                </div>
              </div>
            )}

            {/* Tags */}
            {result.tags.length > 0 && (
              <div className="bg-background border border-card-border rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-card-border">
                  <span className="text-sm font-bold text-foreground">🏷️ Tags & Hashtags</span>
                  <CopyBtn text={result.tags.join(", ")} id="tags" label="Copy All" />
                </div>
                <div className="px-4 py-3 flex flex-wrap gap-2">
                  {result.tags.map((tag, i) => (
                    <button
                      key={i}
                      onClick={() => copy(tag, `tag-${i}`)}
                      className="text-xs bg-primary/10 hover:bg-primary/20 text-primary px-2.5 py-1 rounded-lg font-medium transition-colors"
                    >
                      {tag.startsWith("#") ? tag : `#${tag}`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Fallback raw if parsing fails */}
            {result.titles.length === 0 && result.description === "" && (
              <div className="bg-background border border-card-border rounded-2xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-foreground">SEO Package</span>
                  <CopyBtn text={result.raw} id="raw" label="Copy All" />
                </div>
                <pre className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed font-sans">{result.raw}</pre>
              </div>
            )}
          </div>
        )}
      </div>
    </AiToolLayout>
  );
}

import { useState } from "react";
import { useAiGenerate, useGetChannel } from "@workspace/api-client-react";
import AiToolLayout from "@/components/AiToolLayout";

export default function CommentReplies() {
  const [topic, setTopic] = useState("");
  const [comments, setComments] = useState("");
  const [result, setResult] = useState("");
  const { data: channel } = useGetChannel();
  const aiGenerate = useAiGenerate();

  async function generate() {
    const res = await aiGenerate.mutateAsync({
      data: { tool: "reply", params: { topic, comments, niche: channel?.niche ?? "" } },
    });
    setResult(res.content);
  }

  return (
    <AiToolLayout icon="💬" title="Comment Replies" desc="Friendly, engaging replies that build your community">
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground block mb-1.5">Video Topic</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. Budget travel tips" className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
        </div>
        <div>
          <label className="text-sm font-medium text-foreground block mb-1.5">Paste Comments (one per line)</label>
          <textarea value={comments} onChange={e => setComments(e.target.value)} placeholder={"This video was so helpful!\nCan you make a part 2?\nWhat camera do you use?"} rows={6} className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors resize-none" />
        </div>

        <button onClick={generate} disabled={!comments.trim() || aiGenerate.isPending} className="gradient-bg text-white font-bold px-6 py-3 rounded-xl glow hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2">
          {aiGenerate.isPending ? (<><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Generating…</>) : "💬 Generate Replies"}
        </button>

        {result && (
          <div className="bg-background border border-card-border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-foreground">Your Replies</span>
              <button onClick={() => navigator.clipboard.writeText(result)} className="text-xs bg-muted hover:bg-primary/20 text-muted-foreground hover:text-primary px-3 py-1.5 rounded-lg transition-colors font-medium">Copy All</button>
            </div>
            <pre className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed font-sans">{result}</pre>
          </div>
        )}
      </div>
    </AiToolLayout>
  );
}

import { useState } from "react";
import { useAiGenerate, useGetChannel } from "@workspace/api-client-react";
import AiToolLayout from "@/components/AiToolLayout";

function parseReplies(text: string, comments: string): { comment: string; reply: string }[] {
  const commentLines = comments.split("\n").map(l => l.trim()).filter(Boolean);
  const replyBlocks = text.split(/\n(?=(?:Reply\s*)?\d+[\.):]|\n\d+[\.):])/i).map(s => s.trim()).filter(Boolean);

  if (replyBlocks.length >= commentLines.length && commentLines.length > 1) {
    return commentLines.map((comment, i) => ({
      comment,
      reply: replyBlocks[i]?.replace(/^(?:Reply\s*)?\d+[.):\s]+/i, "").trim() ?? "",
    }));
  }

  const byBlank = text.split(/\n\n+/).map(s => s.trim()).filter(Boolean);
  if (byBlank.length >= commentLines.length && commentLines.length > 1) {
    return commentLines.map((comment, i) => ({
      comment,
      reply: byBlank[i]?.trim() ?? "",
    }));
  }

  return [{ comment: "Your comments", reply: text.trim() }];
}

export default function CommentReplies() {
  const [topic, setTopic] = useState("");
  const [comments, setComments] = useState("");
  const [pairs, setPairs] = useState<{ comment: string; reply: string }[]>([]);
  const [copied, setCopied] = useState<number | string | null>(null);
  const { data: channel } = useGetChannel();
  const aiGenerate = useAiGenerate();

  async function generate() {
    setPairs([]);
    const res = await aiGenerate.mutateAsync({
      data: { tool: "reply", params: { topic, comments, niche: channel?.niche ?? "" } },
    });
    setPairs(parseReplies(res.content, comments));
  }

  function copy(text: string, key: number | string) {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  const allReplies = pairs.map(p => p.reply).join("\n\n");

  return (
    <AiToolLayout icon="💬" title="Comment Replies" desc="Friendly, engaging replies that build your community">
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground block mb-1.5">Video Topic (optional)</label>
          <input
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="e.g. Budget travel tips"
            className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-foreground block mb-1.5">
            Paste Comments <span className="text-muted-foreground font-normal">(one per line)</span>
          </label>
          <textarea
            value={comments}
            onChange={e => setComments(e.target.value)}
            placeholder={"This video was so helpful!\nCan you make a part 2?\nWhat camera do you use?\nBhai ye video bahut achi thi!"}
            rows={5}
            className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors resize-none"
          />
          <p className="text-xs text-muted-foreground mt-1">
            {comments.split("\n").filter(l => l.trim()).length} comment{comments.split("\n").filter(l => l.trim()).length !== 1 ? "s" : ""}
          </p>
        </div>

        <button
          onClick={generate}
          disabled={!comments.trim() || aiGenerate.isPending}
          className="gradient-bg text-white font-bold px-6 py-3 rounded-xl glow hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {aiGenerate.isPending ? (
            <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Writing Replies…</>
          ) : "💬 Generate Replies"}
        </button>

        {pairs.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-foreground">{pairs.length} Repl{pairs.length !== 1 ? "ies" : "y"} Ready</span>
              <button
                onClick={() => copy(allReplies, "all")}
                className="text-xs bg-muted hover:bg-primary/20 text-muted-foreground hover:text-primary px-3 py-1.5 rounded-lg transition-colors font-medium"
              >
                {copied === "all" ? "✓ Copied All" : "Copy All"}
              </button>
            </div>
            {pairs.map((pair, i) => (
              <div key={i} className="bg-background border border-card-border rounded-2xl overflow-hidden">
                {/* Comment */}
                <div className="px-4 py-3 bg-muted/20 border-b border-card-border">
                  <div className="flex items-start gap-2">
                    <span className="text-xs font-bold text-muted-foreground mt-0.5 shrink-0">💬</span>
                    <p className="text-sm text-muted-foreground italic">{pair.comment}</p>
                  </div>
                </div>
                {/* Reply */}
                <div className="px-4 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      <span className="text-xs font-bold text-primary mt-0.5 shrink-0">↩</span>
                      <p className="text-sm text-foreground leading-relaxed">{pair.reply}</p>
                    </div>
                    <button
                      onClick={() => copy(pair.reply, i)}
                      className="text-xs bg-muted hover:bg-primary/20 text-muted-foreground hover:text-primary px-2.5 py-1 rounded-lg transition-colors font-medium shrink-0"
                    >
                      {copied === i ? "✓" : "Copy"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AiToolLayout>
  );
}

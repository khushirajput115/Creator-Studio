import { useState } from "react";
import { useListIdeas, useCreateIdea, useDeleteIdea } from "@workspace/api-client-react";
import { useAuth } from "@workspace/replit-auth-web";
import { useQueryClient } from "@tanstack/react-query";
import SignInPrompt from "@/components/SignInPrompt";

const FORMATS = ["Tutorial", "Vlog", "Review", "Reaction", "Challenge", "Interview", "Commentary", "Short", "List", "Case Study"];

export default function IdeasBank() {
  const { isAuthenticated } = useAuth();
  const { data, isLoading } = useListIdeas({ query: { enabled: isAuthenticated } as never });
  const createIdea = useCreateIdea();
  const deleteIdea = useDeleteIdea();
  const qc = useQueryClient();

  const [title, setTitle] = useState("");
  const [format, setFormat] = useState("Tutorial");
  const [note, setNote] = useState("");
  const [showForm, setShowForm] = useState(false);

  const ideas = data?.ideas ?? [];

  async function handleAdd() {
    if (!title.trim()) return;
    await createIdea.mutateAsync({ data: { title, format, note } });
    qc.invalidateQueries({ queryKey: ["/api/ideas"] });
    setTitle(""); setNote(""); setFormat("Tutorial"); setShowForm(false);
  }

  async function handleDelete(id: string) {
    await deleteIdea.mutateAsync({ id });
    qc.invalidateQueries({ queryKey: ["/api/ideas"] });
  }

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="text-3xl">💡</span>
            <h1 className="text-2xl font-extrabold text-foreground">Ideas Bank</h1>
          </div>
          <p className="text-muted-foreground text-sm ml-12">
            {isAuthenticated ? `${ideas.length} idea${ideas.length !== 1 ? "s" : ""} saved` : "Never run out of video ideas"}
          </p>
        </div>
        {isAuthenticated && (
          <button onClick={() => setShowForm(!showForm)} className="gradient-bg text-white text-sm font-bold px-4 py-2.5 rounded-xl glow hover:opacity-90 transition-all">
            {showForm ? "✕ Cancel" : "+ Add Idea"}
          </button>
        )}
      </div>

      {!isAuthenticated ? (
        <SignInPrompt message="Sign in free to save and organise all your video ideas" />
      ) : (
        <>
          {showForm && (
            <div className="bg-card border border-primary/30 rounded-2xl p-5 mb-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground block mb-1.5">Idea Title</label>
                <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. 10 things I wish I knew before starting YouTube" className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground block mb-2">Format</label>
                <div className="flex flex-wrap gap-2">
                  {FORMATS.map(f => (
                    <button key={f} onClick={() => setFormat(f)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${format === f ? "gradient-bg text-white" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{f}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground block mb-1.5">Note (optional)</label>
                <input value={note} onChange={e => setNote(e.target.value)} placeholder="Any additional details…" className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
              </div>
              <button onClick={handleAdd} disabled={!title.trim() || createIdea.isPending} className="gradient-bg text-white font-bold px-6 py-2.5 rounded-xl glow hover:opacity-90 transition-all disabled:opacity-40">
                {createIdea.isPending ? "Saving…" : "Save Idea 💡"}
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="flex justify-center py-20"><div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" /></div>
          ) : ideas.length === 0 && !showForm ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">💡</div>
              <h3 className="text-lg font-bold text-foreground mb-2">No ideas yet</h3>
              <p className="text-muted-foreground mb-6">Start capturing video ideas before they slip away.</p>
              <button onClick={() => setShowForm(true)} className="gradient-bg text-white font-bold px-6 py-3 rounded-xl glow hover:opacity-90 transition-all">Add Your First Idea</button>
            </div>
          ) : (
            <div className="space-y-3">
              {ideas.map(idea => (
                <div key={idea.id} className="bg-card border border-card-border rounded-2xl p-4 group flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-foreground mb-1">{idea.title}</div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs bg-primary/15 text-primary px-2 py-0.5 rounded-md font-medium">{idea.format}</span>
                      {idea.note && <span className="text-xs text-muted-foreground truncate">{idea.note}</span>}
                      <span className="text-xs text-muted-foreground ml-auto shrink-0">{idea.date}</span>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(idea.id)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all shrink-0">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M3 6h18M19 6l-1 14H6L5 6M10 11v6M14 11v6M8 6V4h8v2"/></svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

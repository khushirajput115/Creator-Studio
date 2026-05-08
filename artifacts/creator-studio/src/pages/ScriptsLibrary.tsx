import { useState } from "react";
import { useListScripts, useDeleteScript } from "@workspace/api-client-react";
import { useAuth } from "@workspace/replit-auth-web";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import SignInPrompt from "@/components/SignInPrompt";

export default function ScriptsLibrary() {
  const { isAuthenticated } = useAuth();
  const { data, isLoading } = useListScripts({ query: { enabled: isAuthenticated } as never });
  const deleteScript = useDeleteScript();
  const qc = useQueryClient();
  const [selected, setSelected] = useState<string | null>(null);

  const scripts = data?.scripts ?? [];
  const selectedScript = scripts.find(s => s.id === selected);

  async function handleDelete(id: string) {
    await deleteScript.mutateAsync({ id });
    qc.invalidateQueries({ queryKey: ["/api/scripts"] });
    if (selected === id) setSelected(null);
  }

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="text-3xl">📚</span>
            <h1 className="text-2xl font-extrabold text-foreground">Scripts Library</h1>
          </div>
          <p className="text-muted-foreground text-sm ml-12">All your saved YouTube scripts</p>
        </div>
        <Link href="/script" className="gradient-bg text-white text-sm font-bold px-4 py-2.5 rounded-xl glow hover:opacity-90 transition-all">
          + New Script
        </Link>
      </div>

      {!isAuthenticated ? (
        <SignInPrompt message="Sign in free to save and access all your scripts in one place" />
      ) : isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : scripts.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📜</div>
          <h3 className="text-lg font-bold text-foreground mb-2">No scripts yet</h3>
          <p className="text-muted-foreground mb-6">Use the Script Writer to generate and save your first script.</p>
          <Link href="/script" className="gradient-bg text-white font-bold px-6 py-3 rounded-xl glow hover:opacity-90 transition-all inline-block">Write a Script</Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-5 gap-4">
          <div className="md:col-span-2 space-y-2">
            {scripts.map(s => (
              <div
                key={s.id}
                onClick={() => setSelected(s.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${selected === s.id ? "border-primary bg-primary/10" : "border-card-border bg-card hover:border-primary/40"}`}
              >
                <div className="font-semibold text-foreground text-sm line-clamp-1">{s.title}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-md">{s.tone}</span>
                  <span className="text-xs text-muted-foreground">{s.date}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="md:col-span-3">
            {selectedScript ? (
              <div className="bg-card border border-card-border rounded-2xl p-5 sticky top-4">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-foreground">{selectedScript.title}</h2>
                    <div className="flex gap-2 mt-1">
                      <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-md">{selectedScript.tone}</span>
                      <span className="text-xs text-muted-foreground">{selectedScript.date}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => navigator.clipboard.writeText(selectedScript.content)} className="text-xs bg-muted hover:bg-primary/20 text-muted-foreground hover:text-primary px-3 py-1.5 rounded-lg transition-colors font-medium">Copy</button>
                    <button onClick={() => handleDelete(selectedScript.id)} className="text-xs bg-destructive/10 hover:bg-destructive/20 text-destructive px-3 py-1.5 rounded-lg transition-colors font-medium">Delete</button>
                  </div>
                </div>
                <div className="max-h-[500px] overflow-y-auto">
                  <pre className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed font-sans">{selectedScript.content}</pre>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 bg-card border border-card-border rounded-2xl">
                <p className="text-muted-foreground text-sm">Select a script to read it</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

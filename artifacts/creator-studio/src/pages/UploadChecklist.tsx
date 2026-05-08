import { useState, useEffect } from "react";
import { useGetChecklist, useUpdateChecklist } from "@workspace/api-client-react";
import { useAuth } from "@workspace/replit-auth-web";
import { useQueryClient } from "@tanstack/react-query";

const ITEMS = [
  "Thumbnail designed and uploaded",
  "Title optimised with keywords",
  "Description written with timestamps",
  "Tags added (15–20 relevant tags)",
  "End screen cards added",
  "Info cards / chapters added",
  "Captions / subtitles enabled",
  "Community post published",
  "Pinned first comment written",
  "Video scheduled or published",
];

const LS_KEY = "cs_checklist_anon";

export default function UploadChecklist() {
  const { isAuthenticated } = useAuth();
  const { data } = useGetChecklist({ query: { enabled: isAuthenticated } as never });
  const updateChecklist = useUpdateChecklist();
  const qc = useQueryClient();
  const [checks, setChecks] = useState<boolean[]>(() => {
    if (!isAuthenticated) {
      try { return JSON.parse(localStorage.getItem(LS_KEY) ?? "[]").concat(Array(ITEMS.length).fill(false)).slice(0, ITEMS.length); } catch { return Array(ITEMS.length).fill(false); }
    }
    return Array(ITEMS.length).fill(false);
  });

  useEffect(() => {
    if (isAuthenticated && data?.checks) {
      const padded = [...data.checks];
      while (padded.length < ITEMS.length) padded.push(false);
      setChecks(padded.slice(0, ITEMS.length));
    }
  }, [data, isAuthenticated]);

  async function toggle(i: number) {
    const next = [...checks];
    next[i] = !next[i];
    setChecks(next);
    if (isAuthenticated) {
      await updateChecklist.mutateAsync({ data: { checks: next } });
      qc.invalidateQueries({ queryKey: ["/api/checklist"] });
    } else {
      localStorage.setItem(LS_KEY, JSON.stringify(next));
    }
  }

  async function resetAll() {
    const next = Array(ITEMS.length).fill(false);
    setChecks(next);
    if (isAuthenticated) {
      await updateChecklist.mutateAsync({ data: { checks: next } });
      qc.invalidateQueries({ queryKey: ["/api/checklist"] });
    } else {
      localStorage.setItem(LS_KEY, JSON.stringify(next));
    }
  }

  const done = checks.filter(Boolean).length;
  const pct = Math.round((done / ITEMS.length) * 100);

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-3xl">✅</span>
          <h1 className="text-2xl font-extrabold text-foreground">Upload Checklist</h1>
        </div>
        <p className="text-muted-foreground text-sm ml-12">
          Everything to do before hitting publish
          {!isAuthenticated && <span className="ml-1 text-primary/70">(saved on this device)</span>}
        </p>
      </div>

      {/* Progress */}
      <div className="bg-card border border-card-border rounded-2xl p-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="font-semibold text-foreground">Progress</span>
          <span className={`text-lg font-extrabold ${pct === 100 ? "text-green-400" : "gradient-text"}`}>{pct}%</span>
        </div>
        <div className="h-3 bg-muted rounded-full overflow-hidden mb-2">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, background: pct === 100 ? "#10b981" : "linear-gradient(90deg,#8b5cf6,#ec4899)" }}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">{done}/{ITEMS.length} tasks complete</span>
          {done > 0 && (
            <button onClick={resetAll} className="text-xs text-muted-foreground hover:text-destructive transition-colors">Reset all</button>
          )}
        </div>
        {pct === 100 && (
          <div className="mt-3 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3 text-green-400 font-semibold text-sm text-center">
            🎉 You're ready to publish!
          </div>
        )}
      </div>

      {/* Items */}
      <div className="space-y-2">
        {ITEMS.map((item, i) => (
          <button
            key={i}
            onClick={() => toggle(i)}
            className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${checks[i] ? "border-green-500/30 bg-green-500/5" : "border-card-border bg-card hover:border-primary/30"}`}
          >
            <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${checks[i] ? "bg-green-500 border-green-500" : "border-muted-foreground/40"}`}>
              {checks[i] && (
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" className="w-3.5 h-3.5">
                  <path d="M20 6L9 17l-5-5"/>
                </svg>
              )}
            </div>
            <span className={`text-sm font-medium transition-colors ${checks[i] ? "text-muted-foreground line-through" : "text-foreground"}`}>{item}</span>
          </button>
        ))}
      </div>

      {!isAuthenticated && (
        <p className="text-xs text-center text-muted-foreground mt-4">
          Your progress is saved on this device. <span className="text-primary">Sign in</span> to sync across all your devices.
        </p>
      )}
    </div>
  );
}

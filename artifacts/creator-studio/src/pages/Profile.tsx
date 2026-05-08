import { useState, useEffect } from "react";
import { useGetChannel, useUpdateChannel } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@workspace/replit-auth-web";
import SignInPrompt from "@/components/SignInPrompt";

const NICHES = ["Gaming", "Tech", "Lifestyle", "Education", "Finance", "Fitness", "Food", "Travel", "Beauty", "Music", "Comedy", "Vlog", "DIY", "Business", "Other"];
const FREQS = ["Daily", "3–4x/week", "1–2x/week", "Bi-weekly", "Monthly"];
const SUBS = ["Just starting", "Under 1K", "1K–10K", "10K–100K", "100K–500K", "500K–1M", "1M+"];

export default function Profile() {
  const { user, logout, isAuthenticated } = useAuth();
  const { data: channel } = useGetChannel();
  const updateChannel = useUpdateChannel();
  const qc = useQueryClient();

  const [name, setName] = useState("");
  const [niche, setNiche] = useState("");
  const [subs, setSubs] = useState("");
  const [freq, setFreq] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (channel) {
      setName(channel.name ?? "");
      setNiche(channel.niche ?? "");
      setSubs(channel.subs ?? "");
      setFreq(channel.freq ?? "");
    }
  }, [channel]);

  async function save() {
    await updateChannel.mutateAsync({ data: { name, niche, subs, freq } });
    qc.invalidateQueries({ queryKey: ["/api/channel"] });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-3xl">👤</span>
          <h1 className="text-2xl font-extrabold text-foreground">Profile</h1>
        </div>
        <p className="text-muted-foreground text-sm ml-12">Manage your account and channel info</p>
      </div>

      {!isAuthenticated ? (
        <SignInPrompt message="Sign in free to set up your channel profile and personalise AI suggestions" />
      ) : (
        <>
          {/* Account card */}
          <div className="bg-card border border-card-border rounded-2xl p-5 mb-6">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Account</h2>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center text-white text-xl font-bold glow-sm">
                {user?.firstName?.[0] ?? user?.email?.[0]?.toUpperCase() ?? "U"}
              </div>
              <div>
                <div className="font-bold text-foreground text-lg">
                  {user?.firstName ? `${user.firstName} ${user.lastName ?? ""}`.trim() : "Creator"}
                </div>
                <div className="text-sm text-muted-foreground">{user?.email ?? "No email"}</div>
              </div>
            </div>
            <button onClick={logout} className="mt-4 w-full bg-destructive/10 hover:bg-destructive/20 text-destructive font-semibold py-2.5 rounded-xl transition-colors text-sm">
              Sign Out
            </button>
          </div>

          {/* Channel settings */}
          <div className="bg-card border border-card-border rounded-2xl p-5 space-y-5">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Channel Settings</h2>

            <div>
              <label className="text-sm font-medium text-foreground block mb-1.5">Channel Name</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Your channel name" className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors" />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground block mb-2">Niche</label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {NICHES.map(n => (
                  <button key={n} onClick={() => setNiche(n)} className={`py-2 px-2 rounded-lg text-xs font-medium transition-all ${niche === n ? "gradient-bg text-white glow-sm" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{n}</button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground block mb-2">Subscriber Count</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SUBS.map(s => (
                  <button key={s} onClick={() => setSubs(s)} className={`py-2 px-2 rounded-lg text-xs font-medium transition-all ${subs === s ? "gradient-bg text-white glow-sm" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{s}</button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground block mb-2">Upload Frequency</label>
              <div className="flex flex-wrap gap-2">
                {FREQS.map(f => (
                  <button key={f} onClick={() => setFreq(f)} className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${freq === f ? "gradient-bg text-white glow-sm" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{f}</button>
                ))}
              </div>
            </div>

            <button onClick={save} disabled={updateChannel.isPending} className="w-full gradient-bg text-white font-bold py-3.5 rounded-xl glow hover:opacity-90 transition-all disabled:opacity-40">
              {saved ? "✓ Saved!" : updateChannel.isPending ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

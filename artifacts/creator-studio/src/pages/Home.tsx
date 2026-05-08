import { Link } from "wouter";
import { useGetCreatorStats, useGetChannel } from "@workspace/api-client-react";
import { useAuth } from "@workspace/replit-auth-web";

const AI_TOOLS = [
  { path: "/script", icon: "✍️", label: "Script Writer", desc: "AI writes your full YouTube script in Hinglish, Gen-Z or English", color: "from-violet-500 to-purple-600", free: true },
  { path: "/seo", icon: "🔍", label: "Title & SEO", desc: "Rank-ready titles, description, and 20 tags", color: "from-blue-500 to-cyan-500", free: true },
  { path: "/hook", icon: "🎣", label: "Hook Generator", desc: "5 hooks — shocking, story, bold, Hinglish & more", color: "from-pink-500 to-rose-500", free: true },
  { path: "/thumbnail", icon: "🖼️", label: "Thumbnail Ideas", desc: "5 click-worthy thumbnail concepts with colours", color: "from-orange-500 to-amber-500", free: true },
  { path: "/replies", icon: "💬", label: "Comment Replies", desc: "Engaging replies for every comment", color: "from-green-500 to-emerald-500", free: true },
];

const SAVE_TOOLS = [
  { path: "/library", icon: "📚", label: "Scripts Library", desc: "All your saved YouTube scripts", color: "from-indigo-500 to-blue-500" },
  { path: "/ideas", icon: "💡", label: "Ideas Bank", desc: "Never run out of video ideas", color: "from-yellow-500 to-orange-500" },
  { path: "/deals", icon: "🤝", label: "Brand Deals", desc: "Track sponsorships & partnerships", color: "from-teal-500 to-cyan-500" },
  { path: "/checklist", icon: "✅", label: "Upload Checklist", desc: "Everything before you hit publish", color: "from-purple-500 to-pink-500" },
];

export default function Home() {
  const { data: stats } = useGetCreatorStats();
  const { data: channel } = useGetChannel();
  const { isAuthenticated, login } = useAuth();

  const statCards = [
    { label: "Scripts Saved", value: stats?.scriptCount ?? 0, icon: "📜", color: "text-violet-400" },
    { label: "Ideas Banked", value: stats?.ideaCount ?? 0, icon: "💡", color: "text-yellow-400" },
    { label: "Brand Deals", value: stats?.dealCount ?? 0, icon: "🤝", color: "text-teal-400" },
    { label: "Checklist", value: `${stats?.checklistPct ?? 0}%`, icon: "✅", color: "text-green-400" },
  ];

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      {/* Hero / Header */}
      <div className="mb-6">
        {isAuthenticated && channel?.name ? (
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center text-white text-lg font-bold glow-sm">
              {channel.name[0].toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                Hey, {channel.name}! 👋
              </h1>
              <p className="text-muted-foreground text-sm">
                {channel.niche ? `${channel.niche} creator` : "Your AI toolkit is ready"}
                {channel.subs ? ` · ${channel.subs} subs` : ""}
              </p>
            </div>
          </div>
        ) : (
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-1">
              Creator Studio 🎬
            </h1>
            <p className="text-muted-foreground text-sm">
              Free AI tools for every YouTuber — scripts, hooks, SEO, thumbnails, and more
            </p>
          </div>
        )}
      </div>

      {/* Sign-in banner for guests */}
      {!isAuthenticated && (
        <div className="gradient-bg rounded-2xl p-4 sm:p-5 mb-6 glow flex items-center justify-between gap-4">
          <div>
            <div className="font-bold text-white text-base">Save your scripts & ideas</div>
            <div className="text-white/80 text-sm">Sign in free to unlock Scripts Library, Ideas Bank, Brand Deals & more</div>
          </div>
          <button
            onClick={login}
            className="bg-white text-primary font-bold px-5 py-2.5 rounded-xl hover:bg-white/90 transition-all text-sm shrink-0"
          >
            Sign In Free
          </button>
        </div>
      )}

      {/* Stats — only for logged in */}
      {isAuthenticated && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {statCards.map(s => (
              <div key={s.label} className="bg-card border border-card-border rounded-2xl p-4">
                <div className="text-2xl mb-2">{s.icon}</div>
                <div className={`text-2xl font-extrabold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5 font-medium">{s.label}</div>
              </div>
            ))}
          </div>

          {(stats?.checklistPct ?? 0) > 0 && (
            <div className="bg-card border border-card-border rounded-2xl p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold text-foreground">Upload Checklist Progress</span>
                <span className="text-sm font-bold text-green-400">{stats!.checklistPct}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${stats!.checklistPct}%`, background: "linear-gradient(90deg,#8b5cf6,#ec4899)" }}
                />
              </div>
            </div>
          )}
        </>
      )}

      {/* AI Tools — free for everyone */}
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-base font-bold text-foreground">✨ AI Tools — Free for Everyone</h2>
        <span className="text-xs bg-green-500/15 text-green-400 px-2.5 py-1 rounded-full font-semibold">No login needed</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
        {AI_TOOLS.map(tool => (
          <Link
            key={tool.path}
            href={tool.path}
            className="group bg-card border border-card-border rounded-2xl p-5 hover:border-primary/40 hover:shadow-lg transition-all cursor-pointer"
          >
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center text-xl mb-3 group-hover:scale-110 transition-transform`}>
              {tool.icon}
            </div>
            <div className="font-bold text-foreground mb-0.5">{tool.label}</div>
            <div className="text-sm text-muted-foreground">{tool.desc}</div>
          </Link>
        ))}
      </div>

      {/* Save tools — requires login */}
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-base font-bold text-foreground">💾 Save & Track</h2>
        {!isAuthenticated && (
          <span className="text-xs bg-primary/15 text-primary px-2.5 py-1 rounded-full font-semibold">Sign in to use</span>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3">
        {SAVE_TOOLS.map(tool => (
          <Link
            key={tool.path}
            href={tool.path}
            className={`group bg-card border border-card-border rounded-2xl p-5 transition-all cursor-pointer ${isAuthenticated ? "hover:border-primary/40 hover:shadow-lg" : "opacity-70 hover:opacity-100"}`}
          >
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center text-xl mb-3 ${isAuthenticated ? "group-hover:scale-110 transition-transform" : ""}`}>
              {tool.icon}
            </div>
            <div className="flex items-center gap-2 mb-0.5">
              <div className="font-bold text-foreground">{tool.label}</div>
              {!isAuthenticated && <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-medium">Sign in</span>}
            </div>
            <div className="text-sm text-muted-foreground">{tool.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}

import { Link } from "wouter";
import { useGetCreatorStats, useGetChannel } from "@workspace/api-client-react";

const TOOLS = [
  { path: "/script", icon: "✍️", label: "Script Writer", desc: "AI-powered full scripts", color: "from-violet-500 to-purple-600" },
  { path: "/seo", icon: "🔍", label: "Title & SEO", desc: "Rank-ready titles & tags", color: "from-blue-500 to-cyan-500" },
  { path: "/hook", icon: "🎣", label: "Hook Generator", desc: "Grab attention in 30s", color: "from-pink-500 to-rose-500" },
  { path: "/thumbnail", icon: "🖼️", label: "Thumbnail Ideas", desc: "Click-worthy concepts", color: "from-orange-500 to-amber-500" },
  { path: "/replies", icon: "💬", label: "Comment Replies", desc: "Engage your audience", color: "from-green-500 to-emerald-500" },
  { path: "/library", icon: "📚", label: "Scripts Library", desc: "All your saved scripts", color: "from-indigo-500 to-blue-500" },
  { path: "/ideas", icon: "💡", label: "Ideas Bank", desc: "Never run out of ideas", color: "from-yellow-500 to-orange-500" },
  { path: "/deals", icon: "🤝", label: "Brand Deals", desc: "Track sponsorships", color: "from-teal-500 to-cyan-500" },
  { path: "/checklist", icon: "✅", label: "Upload Checklist", desc: "Before you go live", color: "from-purple-500 to-pink-500" },
];

export default function Home() {
  const { data: stats } = useGetCreatorStats();
  const { data: channel } = useGetChannel();

  const statCards = [
    { label: "Scripts Saved", value: stats?.scriptCount ?? 0, icon: "📜", color: "text-violet-400" },
    { label: "Ideas Banked", value: stats?.ideaCount ?? 0, icon: "💡", color: "text-yellow-400" },
    { label: "Brand Deals", value: stats?.dealCount ?? 0, icon: "🤝", color: "text-teal-400" },
    { label: "Checklist", value: `${stats?.checklistPct ?? 0}%`, icon: "✅", color: "text-green-400" },
  ];

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center text-white text-lg glow-sm">
            {channel?.name?.[0]?.toUpperCase() ?? "🎬"}
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
              {channel?.name ? `Hey, ${channel.name}! 👋` : "Welcome to Creator Studio! 👋"}
            </h1>
            <p className="text-muted-foreground text-sm">
              {channel?.niche ? `${channel.niche} creator` : "Your AI YouTube toolkit is ready"}
              {channel?.subs ? ` · ${channel.subs} subscribers` : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {statCards.map(s => (
          <div key={s.label} className="bg-card border border-card-border rounded-2xl p-4">
            <div className="text-2xl mb-2">{s.icon}</div>
            <div className={`text-2xl font-extrabold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5 font-medium">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Checklist progress bar */}
      {(stats?.checklistPct ?? 0) > 0 && (
        <div className="bg-card border border-card-border rounded-2xl p-4 mb-8">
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

      {/* Tools grid */}
      <h2 className="text-lg font-bold text-foreground mb-4">All Tools</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {TOOLS.map(tool => (
          <Link
            key={tool.path}
            href={tool.path}
            className="group bg-card border border-card-border rounded-2xl p-5 hover:border-primary/40 hover:glow-sm transition-all cursor-pointer"
          >
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tool.color} flex items-center justify-center text-xl mb-3 group-hover:scale-110 transition-transform`}>
              {tool.icon}
            </div>
            <div className="font-bold text-foreground mb-0.5">{tool.label}</div>
            <div className="text-sm text-muted-foreground">{tool.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}

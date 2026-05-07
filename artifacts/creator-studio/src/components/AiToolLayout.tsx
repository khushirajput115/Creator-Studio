interface Props {
  icon: string;
  title: string;
  desc: string;
  children: React.ReactNode;
}

export default function AiToolLayout({ icon, title, desc, children }: Props) {
  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-3xl">{icon}</span>
          <h1 className="text-2xl font-extrabold text-foreground">{title}</h1>
        </div>
        <p className="text-muted-foreground text-sm ml-12">{desc}</p>
      </div>
      <div className="bg-card border border-card-border rounded-2xl p-5">
        {children}
      </div>
    </div>
  );
}

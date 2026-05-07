import { useState } from "react";
import { useListDeals, useCreateDeal, useUpdateDeal, useDeleteDeal } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const TYPES = ["Dedicated video", "Integration", "Affiliate", "Gifted", "Social post"];
const STATUSES = ["Pending", "Negotiating", "Confirmed", "Completed", "Declined"];

const STATUS_STYLE: Record<string, { badge: string; dot: string }> = {
  Pending:     { badge: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",  dot: "bg-yellow-400" },
  Negotiating: { badge: "bg-blue-500/15 text-blue-400 border-blue-500/20",        dot: "bg-blue-400" },
  Confirmed:   { badge: "bg-violet-500/15 text-violet-400 border-violet-500/20",  dot: "bg-violet-400" },
  Completed:   { badge: "bg-green-500/15 text-green-400 border-green-500/20",     dot: "bg-green-400" },
  Declined:    { badge: "bg-red-500/15 text-red-400 border-red-500/20",           dot: "bg-red-400" },
};

interface Deal {
  id: string;
  brand: string;
  amount?: string;
  type: string;
  status: string;
  notes?: string;
  date: string;
}

export default function BrandDeals() {
  const { data, isLoading } = useListDeals();
  const createDeal = useCreateDeal();
  const updateDeal = useUpdateDeal();
  const deleteDeal = useDeleteDeal();
  const qc = useQueryClient();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [brand, setBrand] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("Dedicated video");
  const [status, setStatus] = useState("Pending");
  const [notes, setNotes] = useState("");

  const deals: Deal[] = (data?.deals ?? []) as Deal[];

  async function handleAdd() {
    if (!brand.trim()) return;
    await createDeal.mutateAsync({ data: { brand, amount, type, status, notes } });
    qc.invalidateQueries({ queryKey: ["/api/deals"] });
    setBrand(""); setAmount(""); setType("Dedicated video"); setStatus("Pending"); setNotes("");
    setShowForm(false);
  }

  async function handleStatusChange(id: string, newStatus: string) {
    await updateDeal.mutateAsync({ id, data: { status: newStatus } });
    qc.invalidateQueries({ queryKey: ["/api/deals"] });
  }

  async function handleDelete(id: string) {
    await deleteDeal.mutateAsync({ id });
    qc.invalidateQueries({ queryKey: ["/api/deals"] });
    if (editingId === id) setEditingId(null);
  }

  const totalValue = deals
    .filter(d => d.status === "Confirmed" || d.status === "Completed")
    .reduce((sum, d) => {
      const n = parseFloat((d.amount ?? "").replace(/[^0-9.]/g, ""));
      return sum + (isNaN(n) ? 0 : n);
    }, 0);

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="text-3xl">🤝</span>
            <h1 className="text-2xl font-extrabold text-foreground">Brand Deals</h1>
          </div>
          <p className="text-muted-foreground text-sm ml-12">Track your sponsorships and partnerships</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setEditingId(null); }}
          className="gradient-bg text-white text-sm font-bold px-4 py-2.5 rounded-xl glow hover:opacity-90 transition-all"
        >
          {showForm ? "✕ Cancel" : "+ Add Deal"}
        </button>
      </div>

      {/* Stats bar */}
      {deals.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: "Total Deals", value: deals.length, color: "text-foreground" },
            { label: "Active", value: deals.filter(d => d.status === "Confirmed" || d.status === "Negotiating").length, color: "text-violet-400" },
            { label: "Confirmed Value", value: totalValue > 0 ? `$${totalValue.toLocaleString()}` : "—", color: "text-green-400" },
          ].map(stat => (
            <div key={stat.label} className="bg-card border border-card-border rounded-2xl p-4 text-center">
              <div className={`text-xl font-extrabold ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Add form */}
      {showForm && (
        <div className="bg-card border border-primary/30 rounded-2xl p-5 mb-6 space-y-4">
          <h3 className="font-bold text-foreground">New Brand Deal</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Brand Name *</label>
              <input
                value={brand}
                onChange={e => setBrand(e.target.value)}
                placeholder="e.g. NordVPN"
                className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Deal Value</label>
              <input
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="e.g. $2,000"
                className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Deal Type</label>
            <div className="flex flex-wrap gap-2">
              {TYPES.map(t => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${type === t ? "gradient-bg text-white" : "bg-muted text-muted-foreground hover:text-foreground"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Status</label>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map(s => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${status === s ? "gradient-bg text-white" : "bg-muted text-muted-foreground hover:text-foreground"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Notes</label>
            <input
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Any notes about this deal…"
              className="w-full bg-background border border-card-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
            />
          </div>
          <button
            onClick={handleAdd}
            disabled={!brand.trim() || createDeal.isPending}
            className="gradient-bg text-white font-bold px-6 py-2.5 rounded-xl glow hover:opacity-90 transition-all disabled:opacity-40"
          >
            {createDeal.isPending ? "Saving…" : "Save Deal 🤝"}
          </button>
        </div>
      )}

      {/* List */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      ) : deals.length === 0 && !showForm ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🤝</div>
          <h3 className="text-lg font-bold text-foreground mb-2">No deals tracked yet</h3>
          <p className="text-muted-foreground mb-6">Keep track of sponsorships, affiliates, and brand partnerships.</p>
          <button onClick={() => setShowForm(true)} className="gradient-bg text-white font-bold px-6 py-3 rounded-xl glow hover:opacity-90 transition-all">
            Add First Deal
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {deals.map(deal => {
            const style = STATUS_STYLE[deal.status] ?? STATUS_STYLE["Pending"];
            const isExpanded = editingId === deal.id;
            return (
              <div key={deal.id} className={`bg-card border rounded-2xl transition-all ${isExpanded ? "border-primary/40" : "border-card-border"}`}>
                {/* Main row */}
                <div className="p-4 flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-bold text-foreground text-base">{deal.brand}</span>
                      {deal.amount && (
                        <span className="text-green-400 font-semibold text-sm">{deal.amount}</span>
                      )}
                      <span className={`text-xs px-2.5 py-1 rounded-full border font-semibold flex items-center gap-1.5 ${style.badge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                        {deal.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-md">{deal.type}</span>
                      {deal.notes && <span className="text-xs text-muted-foreground truncate max-w-[200px]">{deal.notes}</span>}
                      <span className="text-xs text-muted-foreground ml-auto shrink-0">{deal.date}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setEditingId(isExpanded ? null : deal.id)}
                      className={`p-2 rounded-lg text-xs font-semibold transition-all ${isExpanded ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground hover:text-foreground"}`}
                      title="Edit status"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(deal.id)}
                      disabled={deleteDeal.isPending}
                      className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                      title="Delete deal"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                        <path d="M3 6h18M19 6l-1 14H6L5 6M10 11v6M14 11v6M8 6V4h8v2" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Inline status editor */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-card-border">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Update Status</p>
                    <div className="flex flex-wrap gap-2">
                      {STATUSES.map(s => (
                        <button
                          key={s}
                          onClick={() => { handleStatusChange(deal.id, s); setEditingId(null); }}
                          disabled={updateDeal.isPending}
                          className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition-all disabled:opacity-50 ${
                            deal.status === s
                              ? `${STATUS_STYLE[s]?.badge ?? "bg-muted text-muted-foreground"} shadow-sm`
                              : "bg-muted border-transparent text-muted-foreground hover:text-foreground hover:border-primary/30"
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

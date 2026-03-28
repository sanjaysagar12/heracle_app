"use client";

/**
 * Presentation Layer — /clients
 * Consumes the `useClients` data hook. No direct API calls here.
 */

import { useState } from "react";
import Link from "next/link";
import {
  Users, UserPlus, Search, ChevronRight, ArrowLeft,
  Dumbbell, Activity, Zap, X, Check, AlertCircle,
  LayoutDashboard, Salad, Heart, Mail, RefreshCw,
} from "lucide-react";
import { useClients } from "@/lib/hooks/useClients";
import type { ClientDto, ClientStatus } from "@/lib/types/trainer";
import { deriveStatus, formatGoal, getInitials } from "@/lib/types/trainer";

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const navIcons = [
  { icon: LayoutDashboard, href: "/",             label: "Dashboard"     },
  { icon: Users,           href: "/clients",      label: "Clients"       },
  { icon: Dumbbell,        href: "/workout-plans", label: "Workout Plans" },
  { icon: Salad,           href: "/diet-plans",    label: "Diet Plans"    },
  { icon: Activity,        href: "/analytics",     label: "Analytics"     },
  { icon: Heart,           href: "/health",        label: "Health"        },
];

function Sidebar() {
  return (
    <aside className="w-16 shrink-0 flex flex-col items-center bg-white border-r border-zinc-100 py-6 gap-2 z-10">
      <div className="w-9 h-9 rounded-xl bg-zinc-900 flex items-center justify-center mb-6">
        <Zap size={15} className="text-lime-400" />
      </div>
      <nav className="flex flex-col items-center gap-1 flex-1">
        {navIcons.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            title={item.label}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all group relative ${
              item.href === "/clients"
                ? "bg-lime-400 text-zinc-900"
                : "text-zinc-400 hover:bg-zinc-50 hover:text-zinc-700"
            }`}
          >
            <item.icon size={15} />
            <span className="absolute left-12 bg-zinc-900 text-white text-[10px] font-medium px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap transition-opacity z-50">
              {item.label}
            </span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}

// ─── Status helpers ───────────────────────────────────────────────────────────
const statusStyle: Record<ClientStatus, string> = {
  Excellent: "bg-lime-400 text-zinc-900",
  "On Track": "bg-zinc-100 text-zinc-600",
  "At Risk":  "bg-zinc-900 text-white",
};

const avatarStyle: Record<ClientStatus, string> = {
  Excellent: "bg-lime-400 text-zinc-900",
  "On Track": "bg-zinc-100 text-zinc-700",
  "At Risk":  "bg-zinc-900 text-white",
};

// ─── Skeleton row ─────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 px-5 py-4 animate-pulse border-b border-zinc-50 last:border-0">
      <div className="w-10 h-10 rounded-2xl bg-zinc-100 shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-zinc-100 rounded-full w-36" />
        <div className="h-2 bg-zinc-50 rounded-full w-48" />
      </div>
      <div className="hidden sm:block h-1.5 w-28 bg-zinc-100 rounded-full" />
      <div className="hidden md:block h-5 w-16 bg-zinc-100 rounded-full" />
      <div className="h-3 w-14 bg-zinc-100 rounded-full hidden lg:block" />
      <div className="w-4 h-4 rounded-full bg-zinc-100" />
    </div>
  );
}

// ─── Add Client Modal ─────────────────────────────────────────────────────────
function AddClientModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (email: string) => Promise<ClientDto>;
}) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      setLoading(true);
      setError(null);
      const newClient = await onAdd(email.trim());
      console.log("✅ Client added:", newClient);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add client.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-7 py-5 border-b border-zinc-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-lime-400 flex items-center justify-center">
              <UserPlus size={16} className="text-zinc-900" />
            </div>
            <div>
              <p className="text-sm font-black text-zinc-900">Add New Client</p>
              <p className="text-[11px] text-zinc-400">Enter the client's registered email</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full border border-zinc-100 flex items-center justify-center text-zinc-400 hover:bg-zinc-50 transition-all">
            <X size={14} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-7 space-y-5">
          {error && (
            <div className="flex items-start gap-3 bg-rose-50 border border-rose-100 rounded-2xl px-4 py-3">
              <AlertCircle size={14} className="text-rose-500 shrink-0 mt-0.5" />
              <p className="text-xs text-rose-600 leading-relaxed">{error}</p>
            </div>
          )}
          <div>
            <label className="text-xs font-semibold text-zinc-600 mb-2 block">Client Email</label>
            <div className="relative">
              <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@example.com"
                required
                autoFocus
                className="w-full pl-10 pr-4 py-3 text-sm text-zinc-800 border border-zinc-200 rounded-2xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-100 transition-all placeholder:text-zinc-400"
              />
            </div>
            <p className="text-[10px] text-zinc-400 mt-2">
              The client must already have a Heracle account registered with this email.
            </p>
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="flex-1 py-3 text-xs font-semibold text-zinc-500 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-2xl transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !email.trim()}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-black rounded-2xl transition-all ${
                loading || !email.trim()
                  ? "bg-zinc-100 text-zinc-400 cursor-not-allowed"
                  : "bg-zinc-900 text-white hover:bg-zinc-700 shadow-lg shadow-zinc-900/10"
              }`}
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Adding…
                </>
              ) : (
                <><UserPlus size={13} /> Add Client</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Success Toast ────────────────────────────────────────────────────────────
function SuccessToast({ client, onClose }: { client: ClientDto; onClose: () => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-zinc-900 text-white px-5 py-4 rounded-2xl shadow-2xl max-w-xs">
      <div className="w-8 h-8 rounded-xl bg-lime-400 flex items-center justify-center shrink-0">
        <Check size={14} className="text-zinc-900" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-black">Client Added!</p>
        <p className="text-[10px] text-zinc-400 truncate">{client.name}</p>
        <p className="text-[9px] text-zinc-600 truncate">{client.email}</p>
      </div>
      <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors ml-1">
        <X size={12} />
      </button>
    </div>
  );
}

// ─── Client Row ───────────────────────────────────────────────────────────────
function ClientRow({ client }: { client: ClientDto }) {
  const status = deriveStatus(client.progress);
  const pct = Math.round(client.progress * 100);

  return (
    <Link
      href={`/clients/${client.id}`}
      className="group flex items-center gap-4 px-5 py-4 hover:bg-zinc-50/80 transition-all border-b border-zinc-50 last:border-0"
    >
      {/* Avatar */}
      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black shrink-0 group-hover:scale-105 transition-transform ${avatarStyle[status]}`}>
        {client.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={client.avatarUrl} alt={client.name} className="w-full h-full rounded-2xl object-cover" />
        ) : (
          getInitials(client.name)
        )}
      </div>

      {/* Name + email */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-black text-zinc-900 group-hover:text-lime-700 transition-colors truncate">{client.name}</p>
        <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
          {client.email}
          {client.goal && <> · {formatGoal(client.goal)}</>}
        </p>
      </div>

      {/* Progress bar */}
      <div className="hidden sm:flex flex-col gap-1 w-28 shrink-0">
        <div className="flex justify-between text-[9px] text-zinc-400">
          <span>Progress</span>
          <span className="font-bold text-zinc-600">{pct}%</span>
        </div>
        <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${status === "At Risk" ? "bg-zinc-400" : "bg-lime-400"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Status badge */}
      <span className={`hidden md:inline text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${statusStyle[status]}`}>
        {status}
      </span>

      {/* Assigned date + arrow */}
      <div className="flex items-center gap-3 shrink-0">
        <span className="text-[10px] text-zinc-400 hidden lg:block">
          {new Date(client.assignedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
        </span>
        <ChevronRight size={14} className="text-zinc-300 group-hover:text-zinc-900 transition-colors" />
      </div>
    </Link>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ManageClientsPage() {
  const { clients, loading, error, refetch, addClient } = useClients();

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"All" | ClientStatus>("All");
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState<ClientDto | null>(null);

  // Derived / filtered list
  const filtered = clients.filter((c) => {
    const status = deriveStatus(c.progress);
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      formatGoal(c.goal).toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || status === filterStatus;
    return matchSearch && matchStatus;
  });

  const counts = {
    All:        clients.length,
    Excellent:  clients.filter((c) => deriveStatus(c.progress) === "Excellent").length,
    "On Track": clients.filter((c) => deriveStatus(c.progress) === "On Track").length,
    "At Risk":  clients.filter((c) => deriveStatus(c.progress) === "At Risk").length,
  };

  const handleAddClient = async (email: string): Promise<ClientDto> => {
    const newClient = await addClient(email);
    setToast(newClient);
    setTimeout(() => setToast(null), 5000);
    return newClient;
  };

  return (
    <div className="flex h-screen bg-[#f2f2f0] overflow-hidden font-sans">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6">

          {/* ── Header ── */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="text-zinc-400 text-sm font-medium mb-0.5">Heracle PT</p>
              <h1 className="text-[2.2rem] font-black text-zinc-900 leading-none tracking-tight">Manage Clients</h1>
              {!loading && (
                <p className="text-zinc-400 text-sm mt-1">
                  {clients.length} clients · {counts.Excellent} performing excellently
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => refetch()}
                title="Refresh"
                className="w-10 h-10 rounded-2xl bg-white border border-zinc-100 flex items-center justify-center text-zinc-400 hover:border-zinc-300 hover:text-zinc-700 transition-all shadow-sm"
              >
                <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              </button>
              <button
                id="btn-add-client"
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2.5 px-5 py-3 bg-zinc-900 text-white rounded-2xl text-sm font-bold hover:bg-zinc-700 transition-all shadow-lg shadow-zinc-900/10 group"
              >
                <UserPlus size={15} className="group-hover:scale-110 transition-transform" />
                Add Client
              </button>
            </div>
          </div>

          {/* ── Error banner ── */}
          {error && (
            <div className="flex items-center gap-3 bg-rose-50 border border-rose-100 rounded-2xl px-5 py-3.5 mb-5">
              <AlertCircle size={14} className="text-rose-500 shrink-0" />
              <p className="text-xs text-rose-600 flex-1">{error}</p>
              <button onClick={() => refetch()} className="text-xs font-bold text-rose-600 underline">Retry</button>
            </div>
          )}

          {/* ── Status filter chips ── */}
          <div className="grid grid-cols-4 gap-4 mb-5">
            {(["All", "Excellent", "On Track", "At Risk"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`text-left p-4 rounded-2xl border transition-all ${
                  filterStatus === s
                    ? "bg-zinc-900 border-zinc-900 shadow-lg"
                    : "bg-white border-zinc-100 hover:border-zinc-300 shadow-sm"
                }`}
              >
                <p className={`text-2xl font-black ${filterStatus === s ? "text-lime-400" : "text-zinc-900"}`}>
                  {loading ? "—" : counts[s]}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider mt-0.5 text-zinc-400">
                  {s === "All" ? "Total Clients" : s}
                </p>
              </button>
            ))}
          </div>

          {/* ── Search + Back ── */}
          <div className="flex items-center gap-3 mb-4">
            <div className="relative flex-1">
              <Search size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                placeholder="Search by name, email or goal…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-zinc-100 rounded-2xl text-zinc-700 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-300 transition-all shadow-sm"
              />
            </div>
            <Link
              href="/"
              className="flex items-center gap-2 px-4 py-3 bg-white border border-zinc-100 rounded-2xl text-xs font-bold text-zinc-600 hover:border-zinc-300 transition-all shadow-sm"
            >
              <ArrowLeft size={12} /> Dashboard
            </Link>
          </div>

          {/* ── Client list ── */}
          <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-hidden">
            {/* Column headers */}
            <div className="flex items-center gap-4 px-5 py-3 border-b border-zinc-50 bg-zinc-50/40 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
              <span className="w-10 shrink-0" />
              <span className="flex-1">Client</span>
              <span className="hidden sm:block w-28 shrink-0">Today&apos;s Progress</span>
              <span className="hidden md:block w-20 shrink-0">Status</span>
              <span className="hidden lg:block w-16 shrink-0 text-right">Since</span>
              <span className="w-4 shrink-0" />
            </div>

            {/* Loading skeletons */}
            {loading && Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)}

            {/* Client rows */}
            {!loading && filtered.map((c) => <ClientRow key={c.id} client={c} />)}

            {/* Empty states */}
            {!loading && !error && clients.length === 0 && (
              <div className="py-16 text-center">
                <div className="w-12 h-12 rounded-2xl bg-zinc-100 flex items-center justify-center mx-auto mb-3">
                  <Users size={20} className="text-zinc-400" />
                </div>
                <p className="text-sm font-bold text-zinc-600">No clients yet</p>
                <p className="text-xs text-zinc-400 mt-1">Add your first client to get started</p>
                <button
                  onClick={() => setShowModal(true)}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white text-xs font-bold rounded-xl hover:bg-zinc-700 transition-all"
                >
                  <UserPlus size={12} /> Add First Client
                </button>
              </div>
            )}

            {!loading && !error && clients.length > 0 && filtered.length === 0 && (
              <div className="py-12 text-center">
                <p className="text-sm font-bold text-zinc-600">No results</p>
                <p className="text-xs text-zinc-400 mt-1">Try a different search or filter</p>
              </div>
            )}
          </div>

          {!loading && filtered.length > 0 && (
            <p className="text-[11px] text-zinc-400 text-right mt-3 pr-1">
              Showing {filtered.length} of {clients.length} clients
            </p>
          )}
        </div>
      </div>

      {showModal && (
        <AddClientModal
          onClose={() => setShowModal(false)}
          onAdd={handleAddClient}
        />
      )}

      {toast && <SuccessToast client={toast} onClose={() => setToast(null)} />}
    </div>
  );
}

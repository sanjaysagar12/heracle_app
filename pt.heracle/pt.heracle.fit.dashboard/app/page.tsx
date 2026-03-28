"use client";

/**
 * Presentation Layer — Dashboard (/)
 * Consumes `useClients` data hook. No direct API calls here.
 */

import { useState } from "react";
import {
  LayoutDashboard, Users, Dumbbell, Salad, Bell,
  TrendingUp, ArrowUpRight, ArrowDownRight, Flame, Target,
  Activity, MoreHorizontal, Search, ChevronRight, Star,
  RefreshCw, Zap, Heart, Maximize2, Plus, Minus,
} from "lucide-react";
import Link from "next/link";
import { useClients } from "@/lib/hooks/useClients";
import type { ClientDto, ClientStatus } from "@/lib/types/trainer";
import { deriveStatus, formatGoal, getInitials } from "@/lib/types/trainer";

// ─── Static chart data (activity bar chart) ───────────────────────────────────
const barData = [
  { label: "Mon", value: 4,  highlight: false },
  { label: "Tue", value: 6,  highlight: false },
  { label: "Wed", value: 5,  highlight: false },
  { label: "Thu", value: 9,  highlight: true  },
  { label: "Fri", value: 7,  highlight: false },
  { label: "Sat", value: 11, highlight: true  },
  { label: "Sun", value: 3,  highlight: false },
];
const maxBar = Math.max(...barData.map((d) => d.value));

// ─── Status styles ─────────────────────────────────────────────────────────────
const statusStyle: Record<ClientStatus, string> = {
  Excellent: "bg-lime-400 text-zinc-900",
  "On Track": "bg-zinc-100 text-zinc-600",
  "At Risk":  "bg-zinc-900 text-white",
};

// ─── Nav ──────────────────────────────────────────────────────────────────────
const navIcons = [
  { icon: LayoutDashboard, href: "/",             active: true,  label: "Dashboard"     },
  { icon: Users,           href: "/clients",      active: false, label: "Clients"       },
  { icon: Dumbbell,        href: "/workout-plans", active: false, label: "Workout Plans" },
  { icon: Salad,           href: "/diet-plans",    active: false, label: "Diet Plans"    },
  { icon: Activity,        href: "/analytics",     active: false, label: "Analytics"     },
  { icon: Heart,           href: "/health",        active: false, label: "Health"        },
];

// ─── Skeleton helpers ─────────────────────────────────────────────────────────
function SkeletonText({ w = "w-20", h = "h-3" }: { w?: string; h?: string }) {
  return <div className={`${w} ${h} bg-zinc-100 rounded-full animate-pulse`} />;
}

function SkeletonTableRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-5 py-3"><div className="flex items-center gap-2"><div className="w-7 h-7 rounded-full bg-zinc-100" /><div className="h-2.5 w-24 bg-zinc-100 rounded-full" /></div></td>
      <td className="px-5 py-3"><div className="h-2 w-20 bg-zinc-100 rounded-full" /></td>
      <td className="px-5 py-3"><div className="h-1.5 w-16 bg-zinc-100 rounded-full" /></td>
      <td className="px-5 py-3"><div className="h-2.5 w-8 bg-zinc-100 rounded-full" /></td>
      <td className="px-5 py-3"><div className="h-2.5 w-10 bg-zinc-100 rounded-full" /></td>
      <td className="px-5 py-3"><div className="h-5 w-14 bg-zinc-100 rounded-full" /></td>
    </tr>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { clients, loading, error, refetch } = useClients();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("Clients");

  // Derived data from API response
  const topPerformers  = clients.filter((c) => deriveStatus(c.progress) === "Excellent");
  const atRiskClients  = clients.filter((c) => deriveStatus(c.progress) === "At Risk");
  const onTrackClients = clients.filter((c) => deriveStatus(c.progress) === "On Track");

  const avgProgress = clients.length
    ? Math.round((clients.reduce((a, c) => a + c.progress, 0) / clients.length) * 100)
    : 0;

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      formatGoal(c.goal).toLowerCase().includes(searchQuery.toLowerCase())
  );

  const now = new Date();

  return (
    <div className="flex h-screen bg-[#f2f2f0] overflow-hidden font-sans">

      {/* ── Icon Sidebar ── */}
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
                item.active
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
        <div className="text-[10px] font-semibold text-zinc-300 mt-auto">
          {now.getHours().toString().padStart(2, "0")}:{now.getMinutes().toString().padStart(2, "0")}
        </div>
      </aside>

      {/* ── Main Area ── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6">

          {/* Page Title Row */}
          <div className="flex items-end justify-between mb-6">
            <div className="flex items-end gap-3">
              <div>
                <p className="text-zinc-400 text-sm font-medium leading-none mb-0.5">Client Performance</p>
                <h1 className="text-[2.2rem] font-black text-zinc-900 leading-none tracking-tight">Dashboard</h1>
              </div>
              <div className="w-9 h-9 rounded-full bg-lime-400 flex items-center justify-center mb-1">
                <Zap size={16} className="text-zinc-900" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => refetch()}
                title="Refresh client data"
                className="w-8 h-8 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400 hover:bg-white hover:border-zinc-300 transition-all"
              >
                <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
              </button>
              <div className="flex items-center gap-1 bg-white border border-zinc-100 rounded-full p-1">
                {["Clients", "Analytics", "Plans"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`text-xs font-semibold px-4 py-1.5 rounded-full transition-all ${
                      activeTab === tab ? "bg-zinc-900 text-white" : "text-zinc-400 hover:text-zinc-700"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
                <div className="w-8 h-7 rounded-full bg-lime-400 flex items-center justify-center ml-1">
                  <ChevronRight size={13} className="text-zinc-900" />
                </div>
              </div>
            </div>
          </div>

          {/* ── 3-Column Grid ── */}
          <div className="grid grid-cols-[1fr_1.6fr_1fr] gap-4">

            {/* ── COL 1: KPI Cards ── */}
            <div className="flex flex-col gap-4">

              {/* Main KPI */}
              <div className="bg-white rounded-2xl p-5 border border-zinc-100 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Overview</p>
                  <span className="text-[10px] font-bold bg-lime-100 text-lime-700 px-2 py-0.5 rounded-full">↑ 12%</span>
                </div>
                {loading ? (
                  <SkeletonText w="w-20" h="h-9" />
                ) : (
                  <p className="text-[2.4rem] font-black text-zinc-900 leading-none tracking-tighter">
                    {clients.length}
                    <span className="text-sm font-semibold text-zinc-400 ml-1">clients</span>
                  </p>
                )}
                <p className="text-[10px] text-zinc-400 mt-1 font-medium uppercase tracking-wider">Total enrolled athletes</p>

                <div className="border-t border-zinc-50 mt-4 pt-4 grid grid-cols-2 gap-3">
                  <div>
                    {loading ? <SkeletonText w="w-8" h="h-6" /> : (
                      <p className="text-xl font-black text-zinc-900">{onTrackClients.length + topPerformers.length}</p>
                    )}
                    <p className="text-[10px] text-zinc-400 font-medium">On track</p>
                  </div>
                  <div>
                    {loading ? <SkeletonText w="w-8" h="h-6" /> : (
                      <p className="text-xl font-black text-zinc-900 flex items-center gap-1">
                        {atRiskClients.length}
                        {atRiskClients.length > 0 && <span className="text-[10px] text-rose-500 font-bold">↑</span>}
                      </p>
                    )}
                    <p className="text-[10px] text-zinc-400 font-medium">At risk</p>
                  </div>
                </div>
              </div>

              {/* Stat mini cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-zinc-900 text-white rounded-2xl p-4">
                  <div className="w-7 h-7 rounded-lg bg-lime-400 flex items-center justify-center mb-3">
                    <Flame size={13} className="text-zinc-900" />
                  </div>
                  {loading ? <SkeletonText w="w-10" h="h-7" /> : (
                    <p className="text-2xl font-black leading-none">{topPerformers.length}</p>
                  )}
                  <p className="text-[10px] text-zinc-400 mt-1 font-medium">Excellent</p>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-zinc-100">
                  <div className="w-7 h-7 rounded-lg bg-zinc-100 flex items-center justify-center mb-3">
                    <Target size={13} className="text-zinc-500" />
                  </div>
                  {loading ? <SkeletonText w="w-12" h="h-7" /> : (
                    <p className="text-2xl font-black text-zinc-900 leading-none">{avgProgress}%</p>
                  )}
                  <p className="text-[10px] text-zinc-400 mt-1 font-medium">Avg Progress</p>
                </div>
              </div>

              {/* Quick nav */}
              <Link href="/workout-plans" className="group flex items-center gap-3 p-4 bg-lime-400 rounded-2xl hover:bg-lime-300 transition-all">
                <div className="w-8 h-8 rounded-xl bg-zinc-900 flex items-center justify-center shrink-0">
                  <Dumbbell size={14} className="text-lime-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-zinc-900">Workout Plans</p>
                  <p className="text-[10px] text-zinc-700">12 active plans</p>
                </div>
                <ChevronRight size={14} className="text-zinc-700 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link href="/diet-plans" className="group flex items-center gap-3 p-4 bg-white rounded-2xl border border-zinc-100 hover:border-sky-200 hover:bg-sky-50 transition-all">
                <div className="w-8 h-8 rounded-xl bg-sky-100 flex items-center justify-center shrink-0">
                  <Salad size={14} className="text-sky-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-zinc-800">Diet Plans</p>
                  <p className="text-[10px] text-zinc-400">9 active plans</p>
                </div>
                <ChevronRight size={14} className="text-zinc-300 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all" />
              </Link>
            </div>

            {/* ── COL 2: Bar Chart + Client Table ── */}
            <div className="flex flex-col gap-4">

              {/* Analytics bar chart */}
              <div className="bg-white rounded-2xl p-5 border border-zinc-100 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-lime-400" />
                    <p className="text-xs font-bold text-zinc-800">Analytics</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button className="w-6 h-6 rounded-lg border border-zinc-100 flex items-center justify-center text-zinc-400 hover:bg-zinc-50"><Plus size={11}/></button>
                    <button className="w-6 h-6 rounded-lg border border-zinc-100 flex items-center justify-center text-zinc-400 hover:bg-zinc-50"><Minus size={11}/></button>
                    <button className="w-6 h-6 rounded-lg border border-zinc-100 flex items-center justify-center text-zinc-400 hover:bg-zinc-50"><Maximize2 size={11}/></button>
                  </div>
                </div>

                <div className="flex items-end gap-6 mb-4">
                  <div>
                    {loading ? <SkeletonText w="w-24" h="h-8" /> : (
                      <p className="text-[1.8rem] font-black text-zinc-900 leading-none">
                        {clients.length}
                        <span className="text-xs font-semibold text-zinc-400 ml-1">clients</span>
                      </p>
                    )}
                    <p className="text-[10px] text-zinc-400 font-medium mt-0.5">Total athletes</p>
                  </div>
                  <div className="ml-auto text-right">
                    {loading ? <SkeletonText w="w-20" h="h-8" /> : (
                      <p className="text-[1.8rem] font-black text-zinc-900 leading-none">
                        {avgProgress}
                        <span className="text-xs font-semibold text-zinc-400">%</span>
                        <span className="text-xs font-bold text-lime-500 ml-2">↑ 0.7%</span>
                      </p>
                    )}
                    <p className="text-[10px] text-zinc-400 font-medium mt-0.5">Avg goal completion</p>
                  </div>
                </div>

                {/* Bar chart */}
                <div className="flex items-end gap-1.5 h-24">
                  {barData.map((bar) => (
                    <div key={bar.label} className="flex flex-col items-center gap-1 flex-1">
                      <div className="w-full flex flex-col justify-end" style={{ height: "80px" }}>
                        <div
                          className={`w-full rounded-t-lg transition-all ${bar.highlight ? "bg-lime-400" : "bg-zinc-900"}`}
                          style={{ height: `${(bar.value / maxBar) * 80}px` }}
                        />
                      </div>
                      <span className="text-[9px] text-zinc-400 font-medium">{bar.label}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-1.5 mt-4 overflow-x-auto pb-0.5">
                  {["Tracker", "Medical", "Fitness", "Insights", "AI Coach"].map((t, i) => (
                    <button key={t} className={`text-[10px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap transition-all ${i === 0 ? "bg-lime-400 text-zinc-900" : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"}`}>{t}</button>
                  ))}
                </div>
              </div>

              {/* Client Table */}
              <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden flex-1">
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-50">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-zinc-900">All Clients</p>
                    {!loading && <span className="text-[10px] text-zinc-400">{filtered.length} shown</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                      <input
                        type="text"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-7 pr-3 py-1.5 text-[11px] bg-zinc-50 border border-zinc-100 rounded-full w-36 focus:outline-none focus:border-lime-300 focus:ring-1 focus:ring-lime-100 transition-all placeholder:text-zinc-400"
                      />
                    </div>
                    <Link href="/clients">
                      <button className="w-7 h-7 rounded-full border border-zinc-100 flex items-center justify-center text-zinc-400 hover:bg-zinc-50" title="Manage clients">
                        <MoreHorizontal size={12} />
                      </button>
                    </Link>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-zinc-50/70">
                        {["Client", "Goal", "Progress", "Status"].map((h) => (
                          <th key={h} className="text-left text-[10px] font-semibold text-zinc-400 px-5 py-2.5 uppercase tracking-wider whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-50">
                      {loading && Array.from({ length: 5 }).map((_, i) => <SkeletonTableRow key={i} />)}

                      {!loading && filtered.map((client) => {
                        const status = deriveStatus(client.progress);
                        const pct = Math.round(client.progress * 100);
                        return (
                          <tr
                            key={client.id}
                            onClick={() => window.location.href = `/clients/${client.id}`}
                            className="hover:bg-zinc-50/80 transition-colors cursor-pointer group"
                          >
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-2">
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0 ${
                                  status === "Excellent" ? "bg-lime-400 text-zinc-800" :
                                  status === "At Risk"   ? "bg-zinc-900 text-white"    : "bg-zinc-100 text-zinc-600"
                                }`}>
                                  {client.avatarUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={client.avatarUrl} alt={client.name} className="w-full h-full rounded-full object-cover" />
                                  ) : getInitials(client.name)}
                                </div>
                                <span className="font-semibold text-zinc-800 whitespace-nowrap group-hover:text-lime-700 transition-colors">{client.name}</span>
                                {status === "Excellent" && <Star size={10} className="text-lime-400 fill-lime-400" />}
                              </div>
                            </td>
                            <td className="px-5 py-3 text-zinc-400 whitespace-nowrap">{formatGoal(client.goal)}</td>
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-1.5">
                                <div className="h-1 w-16 bg-zinc-100 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${status === "Excellent" ? "bg-lime-400" : status === "At Risk" ? "bg-rose-400" : "bg-zinc-400"}`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <span className="text-zinc-500 font-semibold">{pct}%</span>
                              </div>
                            </td>
                            <td className="px-5 py-3">
                              <div className="flex items-center justify-between">
                                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${statusStyle[status]}`}>{status}</span>
                                <ChevronRight size={12} className="text-zinc-200 group-hover:text-lime-400 transition-colors" />
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                      {!loading && filtered.length === 0 && (
                        <tr><td colSpan={4} className="px-5 py-8 text-center text-zinc-400 text-xs">
                          {clients.length === 0 ? (
                            <Link href="/clients" className="text-lime-600 font-bold underline">Add your first client →</Link>
                          ) : "No clients found."}
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* ── COL 3: Performers + Attention ── */}
            <div className="flex flex-col gap-4">

              {/* Top Performers */}
              <div className="bg-white rounded-2xl p-4 border border-zinc-100 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-lime-400" />
                    <p className="text-xs font-bold text-zinc-800">Top Performers</p>
                  </div>
                  <span className="text-[9px] font-bold bg-lime-50 text-lime-700 px-1.5 py-0.5 rounded-full">{topPerformers.length}</span>
                </div>

                {loading ? (
                  <div className="space-y-2 animate-pulse">
                    <div className="h-16 bg-zinc-100 rounded-xl" />
                    <div className="h-8 bg-zinc-50 rounded-xl" />
                    <div className="h-8 bg-zinc-50 rounded-xl" />
                  </div>
                ) : topPerformers.length > 0 ? (
                  <>
                    {/* Featured */}
                    <div className="rounded-xl bg-zinc-900 p-3 mb-3 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-lime-400 flex items-center justify-center text-xs font-black text-zinc-900 shrink-0">
                        {getInitials(topPerformers[0].name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-white truncate">{topPerformers[0].name}</p>
                        <p className="text-[9px] text-zinc-400 mt-0.5">{formatGoal(topPerformers[0].goal)}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xl font-black text-white">{Math.round(topPerformers[0].progress * 100)}%</p>
                      </div>
                    </div>

                    {/* Others */}
                    <div className="flex flex-col gap-2">
                      {topPerformers.slice(1).map((c) => (
                        <div key={c.id} className="flex items-center gap-2 p-2 rounded-xl hover:bg-zinc-50 transition-colors">
                          <div className="w-7 h-7 rounded-full bg-lime-100 flex items-center justify-center text-[9px] font-bold text-lime-700 shrink-0">
                            {getInitials(c.name)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-semibold text-zinc-800 truncate">{c.name}</p>
                            <p className="text-[9px] text-zinc-400">{formatGoal(c.goal)}</p>
                          </div>
                          <div className="flex items-center gap-0.5 text-lime-600 text-[10px] font-bold">
                            <ArrowUpRight size={10}/>{Math.round(c.progress * 100)}%
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Mini progress bars */}
                    <div className="mt-3 flex flex-col gap-1.5">
                      {topPerformers.map((c) => (
                        <div key={c.id} className="flex items-center gap-2">
                          <span className="text-[9px] text-zinc-400 w-14 truncate">{c.name.split(" ")[0]}</span>
                          <div className="flex-1 h-1 bg-zinc-100 rounded-full overflow-hidden">
                            <div className="h-full bg-lime-400 rounded-full" style={{ width: `${Math.round(c.progress * 100)}%` }} />
                          </div>
                          <span className="text-[9px] font-bold text-zinc-600 w-7 text-right">{Math.round(c.progress * 100)}%</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-zinc-400 text-center py-4">No top performers yet</p>
                )}
              </div>

              {/* Needs Attention */}
              <div className="bg-white rounded-2xl p-4 border border-zinc-100 shadow-sm flex-1">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-zinc-900" />
                    <p className="text-xs font-bold text-zinc-800">Needs Attention</p>
                  </div>
                  {!loading && (
                    <span className="text-[9px] font-bold bg-zinc-900 text-white px-1.5 py-0.5 rounded-full">
                      {atRiskClients.length}
                    </span>
                  )}
                </div>

                {loading ? (
                  <div className="space-y-2 animate-pulse">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-10 bg-zinc-50 rounded-xl" />
                    ))}
                  </div>
                ) : atRiskClients.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {atRiskClients.map((c: ClientDto, i: number) => {
                      const pct = Math.round(c.progress * 100);
                      return (
                        <Link
                          key={c.id}
                          href={`/clients/${c.id}`}
                          className={`flex items-center gap-2 p-2.5 rounded-xl transition-colors ${i === 0 ? "bg-zinc-50 border border-zinc-100" : "hover:bg-zinc-50"}`}
                        >
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-black shrink-0 ${i === 0 ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-500"}`}>
                            {getInitials(c.name)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-semibold text-zinc-800 truncate">{c.name}</p>
                            <p className="text-[9px] text-zinc-400">{formatGoal(c.goal)}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="flex items-center gap-0.5 text-rose-500 text-[10px] font-bold justify-end">
                              <ArrowDownRight size={10}/>{pct}%
                            </div>
                            <div className="h-0.5 w-10 bg-zinc-100 rounded-full mt-1 overflow-hidden">
                              <div className="h-full bg-rose-400 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-400 text-center py-4">All clients on track 🎉</p>
                )}

                {/* Workout stats */}
                {!loading && (
                  <div className="mt-4 pt-3 border-t border-zinc-50">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-lime-400" />
                        <p className="text-[10px] font-bold text-zinc-700">Avg Nutrition Progress</p>
                      </div>
                      <span className="text-[9px] font-bold text-lime-600 bg-lime-50 px-1.5 py-0.5 rounded-full">↑ Today</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-zinc-50 rounded-xl p-2.5">
                        <p className="text-base font-black text-zinc-900">{avgProgress}<span className="text-[9px] text-zinc-400 font-normal ml-0.5">%</span></p>
                        <p className="text-[9px] text-zinc-400 font-medium">Avg Progress</p>
                      </div>
                      <div className="bg-zinc-50 rounded-xl p-2.5">
                        <p className="text-base font-black text-zinc-900">{topPerformers.length}<span className="text-[9px] text-zinc-400 font-normal ml-0.5">/{clients.length}</span></p>
                        <p className="text-[9px] text-zinc-400 font-medium">Excellent</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

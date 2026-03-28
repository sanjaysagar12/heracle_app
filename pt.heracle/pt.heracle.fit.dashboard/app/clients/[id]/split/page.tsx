"use client";

import { use, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Calendar, RotateCcw, Check, X, 
  Dumbbell, Moon, RefreshCw, AlertCircle, Save,
  ChevronDown, Info
} from "lucide-react";
import { useWorkoutSplit } from "@/lib/hooks/useWorkoutSplit";
import type { 
  SplitDayAssignmentDto, 
  WorkoutLogDto 
} from "@/lib/types/trainer";

export interface EnrichedSession extends WorkoutLogDto {
  _name?: string;
  _category?: string[];
}

const DAYS_OF_WEEK = [
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"
];

const DAY_LABELS: Record<string, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday"
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function Skeleton({ className }: { className?: string }) {
  return <div className={`bg-zinc-100 rounded-xl animate-pulse ${className ?? ""}`} />;
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function SplitPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  
  const { 
    activeSplit, 
    sessions, 
    loading, 
    saving, 
    error, 
    saveSplit, 
    refetch 
  } = useWorkoutSplit(id);

  // Local draft state to hold changes before saving
  const [draft, setDraft] = useState<Record<string, number | null>>({});
  const [isDirty, setIsDirty] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);

  // Sync draft with activeSplit once loaded
  useEffect(() => {
    const initialDraft: Record<string, number | null> = {};
    DAYS_OF_WEEK.forEach(day => {
      const assignment = activeSplit.find(a => a.day.toLowerCase() === day);
      initialDraft[day] = assignment ? assignment.sessionId : null;
    });
    setDraft(initialDraft);
    setIsDirty(false);
  }, [activeSplit]);

  const handleDayChange = (day: string, sessionId: number | null) => {
    setDraft(prev => {
      const next = { ...prev, [day]: sessionId };
      setIsDirty(true);
      return next;
    });
  };

  const handleSave = async () => {
    try {
      const splitData: SplitDayAssignmentDto[] = Object.entries(draft)
        .filter(([_, sessionId]) => sessionId !== null)
        .map(([day, sessionId]) => ({
          day,
          sessionId: sessionId as number
        }));

      await saveSplit(splitData);
      setSuccessMessage(true);
      setIsDirty(false);
      setTimeout(() => setSuccessMessage(false), 3000);
    } catch (err) {
      // Error handled by hook
    }
  };

  if (error && !loading) {
    return (
      <div className="min-h-screen bg-[#f2f2f0] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-8 max-w-sm w-full text-center">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={20} className="text-rose-500" />
          </div>
          <p className="text-sm font-black text-zinc-900 mb-1">Failed to load split</p>
          <p className="text-xs text-zinc-400 mb-5">{error}</p>
          <div className="flex gap-3">
            <button onClick={() => router.back()} className="flex-1 py-2.5 text-xs font-bold border border-zinc-200 rounded-xl hover:bg-zinc-50 transition-colors">← Back</button>
            <button onClick={() => refetch()} className="flex-1 py-2.5 text-xs font-black bg-zinc-900 text-white rounded-xl hover:bg-zinc-700 transition-all">Retry</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f2f2f0] font-sans pb-24">
      <div className="max-w-4xl mx-auto p-6 space-y-6">

        {/* ── Header ── */}
        <div className="flex items-center gap-4">
          <Link href={`/clients/${id}`} className="w-10 h-10 rounded-2xl bg-white border border-zinc-100 flex items-center justify-center text-zinc-500 hover:border-zinc-300 transition-all shadow-sm">
            <ArrowLeft size={16} />
          </Link>
          <div className="flex-1">
            <p className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest">Workout Schedule</p>
            <h1 className="text-2xl font-black text-zinc-900">Weekly Split</h1>
          </div>
          <button 
            onClick={() => refetch()} 
            disabled={loading || saving}
            className="w-10 h-10 rounded-2xl bg-white border border-zinc-100 flex items-center justify-center text-zinc-400 hover:border-zinc-300 transition-all shadow-sm disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* ── Info Card ── */}
        <div className="bg-zinc-900 rounded-[32px] p-6 text-white flex items-center gap-6 shadow-xl overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-lime-400/10 blur-3xl rounded-full -mr-16 -mt-16" />
          <div className="w-14 h-14 rounded-2xl bg-lime-400 flex items-center justify-center shrink-0 shadow-lg shadow-lime-400/20">
            <Calendar size={24} className="text-zinc-900" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-black leading-tight">Plan the Week</h2>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed max-w-sm">
              Assign workout sessions to specific days. Unassigned days are automatically treated as <strong>Rest Days</strong>.
            </p>
          </div>
          <div className="hidden sm:block text-right">
            <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-300">Live Editor</span>
            </div>
          </div>
        </div>

        {/* ── Split Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {loading ? (
            Array.from({ length: 7 }).map((_, i) => <Skeleton key={i} className="h-44" />)
          ) : (
            DAYS_OF_WEEK.map((day) => (
              <DayCard 
                key={day} 
                day={day} 
                assignedSessionId={draft[day]} 
                availableSessions={sessions}
                onSelect={(sid) => handleDayChange(day, sid)}
              />
            ))
          )}
        </div>

        {/* ── Sessions Legend ── */}
        <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <Info size={14} className="text-zinc-400" />
            <h3 className="text-xs font-black text-zinc-900 uppercase tracking-widest">Available Client Sessions</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {sessions.length === 0 ? (
              <p className="text-xs text-zinc-400 italic">No sessions created for this client yet.</p>
            ) : (
              sessions.map(s => (
                <div key={s.id} className="group relative flex items-center gap-2 bg-zinc-50 hover:bg-zinc-100 border border-zinc-100 px-3 py-2 rounded-2xl transition-all">
                   <div className="w-6 h-6 rounded-lg bg-white flex items-center justify-center shadow-sm">
                     <Dumbbell size={10} className="text-zinc-600" />
                   </div>
                   <span className="text-xs font-bold text-zinc-700">{(s as EnrichedSession).notes || (s as EnrichedSession)._name || `Session #${s.id}`}</span>
                </div>
              ))
            )}
            <div className="flex items-center gap-2 bg-zinc-50 border border-zinc-100 px-3 py-2 rounded-2xl opacity-60">
               <div className="w-6 h-6 rounded-lg bg-white flex items-center justify-center shadow-sm">
                 <Moon size={10} className="text-zinc-400" />
               </div>
               <span className="text-xs font-bold text-zinc-400">Rest Day</span>
            </div>
          </div>
        </div>

        {/* ── Floating Save Bar ── */}
        {(isDirty || successMessage || saving) && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-sm px-4 animate-in fade-in slide-in-from-bottom-4 transition-all z-50">
            <div className="bg-zinc-900 border border-white/10 rounded-[32px] p-2 flex items-center gap-3 shadow-2xl">
              {successMessage ? (
                <div className="flex-1 flex items-center justify-center gap-2 text-lime-400 py-3">
                  <Check size={18} />
                  <span className="text-sm font-black">Split Updated!</span>
                </div>
              ) : (
                <>
                  <button 
                    onClick={() => setDraft(Object.fromEntries(activeSplit.map(a => [a.day.toLowerCase(), a.sessionId])))}
                    className="px-6 py-3 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
                  >
                    Discard
                  </button>
                  <button 
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-zinc-900 py-3 rounded-[24px] text-sm font-black flex items-center justify-center gap-2 transition-all"
                  >
                    {saving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// ─── Sub-Components ───────────────────────────────────────────────────────────

function DayCard({ 
  day, 
  assignedSessionId, 
  availableSessions, 
  onSelect 
}: { 
  day: string; 
  assignedSessionId: number | null; 
  availableSessions: WorkoutLogDto[];
  onSelect: (sid: number | null) => void;
}) {
  const isRest = assignedSessionId === null;
  const session = availableSessions.find(s => s.id === assignedSessionId);

  return (
    <div className={`flex flex-col rounded-3xl border transition-all overflow-hidden ${
      isRest ? "bg-white border-zinc-100 shadow-sm" : "bg-white border-lime-100 ring-1 ring-lime-50 shadow-md"
    }`}>
      {/* Day Header */}
      <div className={`px-4 py-3 text-center border-b ${isRest ? "bg-zinc-50/50 border-zinc-50" : "bg-lime-50/30 border-lime-50"}`}>
        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{day.slice(0, 3)}</p>
      </div>

      {/* Content Area */}
      <div className="flex-1 p-4 flex flex-col items-center justify-center text-center gap-3">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
          isRest ? "bg-zinc-100 text-zinc-400" : "bg-zinc-900 text-lime-400 shadow-lg shadow-black/10"
        }`}>
          {isRest ? <Moon size={22} /> : <Dumbbell size={22} />}
        </div>
        
        <div className="min-h-[40px] flex flex-col items-center justify-center">
          <p className={`text-xs font-black truncate max-w-full ${isRest ? "text-zinc-400" : "text-zinc-900"}`}>
            {isRest ? "Rest Day" : ((session as EnrichedSession)?.notes || (session as EnrichedSession)?._name || `Session #${assignedSessionId}`)}
          </p>
          {!isRest && (
            <p className="text-[9px] font-bold text-lime-600 mt-0.5 uppercase tracking-wide">
              {Array.isArray((session as EnrichedSession)?._category) ? (session as EnrichedSession)!._category![0] : "Workout"}
            </p>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="p-3 bg-zinc-50/30 border-t border-zinc-50">
        <div className="relative group/select">
          <select 
            value={assignedSessionId ?? ""} 
            onChange={(e) => onSelect(e.target.value === "" ? null : Number(e.target.value))}
            className="w-full bg-white border border-zinc-200 rounded-xl px-3 py-2 text-[10px] font-bold text-zinc-700 appearance-none cursor-pointer focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition-all pr-8 hover:border-zinc-300"
          >
            <option value="">Rest Day</option>
            {availableSessions.map(s => (
              <option key={s.id} value={s.id}>
                {(s as EnrichedSession).notes || (s as EnrichedSession)._name || `Session #${s.id}`}
              </option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400 group-hover/select:text-zinc-600 transition-colors">
            <ChevronDown size={12} />
          </div>
        </div>
      </div>
    </div>
  );
}

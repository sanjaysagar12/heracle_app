"use client";

/**
 * Presentation Layer — /clients/[id]
 * Consumes useClientDetail hook. No direct API calls.
 */

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Dumbbell, Salad, RefreshCw, AlertCircle,
  ChevronRight, Scale, Zap, User, Target,
  Flame, Droplets, Wheat, Activity, Star, Pencil, X
} from "lucide-react";
import { useClientDetail } from "@/lib/hooks/useClientDetail";
import type { EnrichedWorkoutLog, LogEntry } from "@/lib/hooks/useClientDetail";
import { 
  patchClientBodyMetrics, 
  patchClientNutritionTargets,
  patchWorkoutLogReview,
  SaveBodyMetricsPayload,
  SaveTargetsPayload 
} from "@/lib/api/trainer";
import type { MealLogDto, FoodItemDto, DailyNutritionalStatusDto, DetailedClientDto } from "@/lib/types/trainer";
import { deriveStatus, formatGoal, getInitials } from "@/lib/types/trainer";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmt(n?: number | null, unit = "") {
  if (n == null) return "—";
  return `${n}${unit}`;
}

function capitalize(s?: string | null) {
  if (!s) return "—";
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " ");
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function Skeleton({ className }: { className?: string }) {
  return <div className={`bg-zinc-100 rounded-xl animate-pulse ${className ?? ""}`} />;
}

// ─── Stat chip ────────────────────────────────────────────────────────────────
function StatChip({ label, value, icon: Icon }: { label: string; value: string; icon: React.ElementType }) {
  return (
    <div className="flex items-center gap-3 bg-white rounded-2xl border border-zinc-100 px-4 py-3 shadow-sm">
      <div className="w-8 h-8 rounded-xl bg-zinc-50 flex items-center justify-center shrink-0">
        <Icon size={14} className="text-zinc-500" />
      </div>
      <div>
        <p className="text-[10px] text-zinc-400 font-medium">{label}</p>
        <p className="text-sm font-black text-zinc-900">{value}</p>
      </div>
    </div>
  );
}

// ─── Macro ring ───────────────────────────────────────────────────────────────
function MacroBar({ label, consumed, target, color }: { label: string; consumed: number; target: number; color: string }) {
  const pct = target > 0 ? Math.min(Math.round((consumed / target) * 100), 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-[10px] text-zinc-400 mb-1">
        <span>{label}</span>
        <span className="font-bold text-zinc-700">{consumed}g / {target}g</span>
      </div>
      <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ─── Nutrition status card ────────────────────────────────────────────────────
function NutritionCard({ status }: { status: DailyNutritionalStatusDto | null }) {
  if (!status) return (
    <div className="bg-white rounded-2xl p-5 border border-zinc-100 shadow-sm">
      <p className="text-xs font-bold text-zinc-800 mb-3">Today's Nutrition</p>
      <p className="text-xs text-zinc-400">No data available</p>
    </div>
  );

  const { consumed, targets } = status;
  const calPct = targets.calories > 0 ? Math.min(Math.round((consumed.calories / targets.calories) * 100), 100) : 0;

  return (
    <div className="bg-white rounded-2xl p-5 border border-zinc-100 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-bold text-zinc-800">Today's Nutrition</p>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${calPct >= 80 ? "bg-lime-50 text-lime-700" : "bg-zinc-50 text-zinc-500"}`}>
          {calPct}%
        </span>
      </div>

      {/* Calorie ring summary */}
      <div className="flex items-center gap-4 mb-4">
        <div className="relative w-16 h-16 shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="26" fill="none" stroke="#f4f4f5" strokeWidth="7" />
            <circle
              cx="32" cy="32" r="26" fill="none"
              stroke={calPct >= 80 ? "#a3e635" : "#e4e4e7"}
              strokeWidth="7"
              strokeDasharray={`${calPct * 1.633} 163.3`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-[10px] font-black text-zinc-900">{consumed.calories}<br /><span className="font-normal text-zinc-400">cal</span></p>
          </div>
        </div>
        <div className="flex-1">
          <p className="text-xs text-zinc-400">Target: <span className="font-bold text-zinc-700">{targets.calories} kcal</span></p>
          <p className="text-[10px] text-zinc-400 mt-0.5 leading-relaxed">
            {targets.calories - consumed.calories > 0 ? `${targets.calories - consumed.calories} kcal remaining` : "Target reached!"}
          </p>
        </div>
      </div>

      {/* Macros */}
      <div className="space-y-2.5">
        <MacroBar label="Protein" consumed={consumed.protein} target={targets.protein} color="bg-lime-400" />
        <MacroBar label="Carbs" consumed={consumed.carbs} target={targets.carbs} color="bg-sky-400" />
        <MacroBar label="Fat" consumed={consumed.fat} target={targets.fat} color="bg-amber-400" />
        <MacroBar label="Fiber" consumed={consumed.fiber} target={targets.fiber} color="bg-purple-400" />
      </div>
    </div>
  );
}

// ─── Workout log card ─────────────────────────────────────────────────────────
function WorkoutLogCard({ log }: { log: EnrichedWorkoutLog & { _name?: unknown; _category?: unknown } }) {
  const sessionName = typeof log._name === "string" ? log._name : `Session #${log.sessionId ?? log.id}`;
  const categories: string[] = Array.isArray(log._category) ? (log._category as string[]) : [];

  return (
    <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-50">
        <div className="w-8 h-8 rounded-xl bg-zinc-900 flex items-center justify-center shrink-0">
          <Dumbbell size={13} className="text-lime-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-black text-zinc-900 truncate">{sessionName}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            {categories.slice(0, 3).map((cat) => (
              <span key={cat} className="text-[9px] font-semibold bg-zinc-100 text-zinc-500 px-1.5 py-0.5 rounded-md">{cat}</span>
            ))}
            <span className="text-[10px] text-zinc-400">{new Date(log.createdAt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {log.ptReview && (
            <div className="flex items-center gap-1 bg-lime-50 text-lime-700 text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0">
              <Star size={9} className="fill-lime-400 text-lime-400" /> Reviewed
            </div>
          )}
          <button 
            onClick={() => (window as any).openReviewModal?.(log)} 
            className="text-[10px] font-bold text-zinc-400 hover:text-zinc-900 px-2 py-1 rounded-lg border border-transparent hover:border-zinc-200 transition-all"
          >
            {log.ptReview ? "Update Review" : "Review Log"}
          </button>
        </div>
      </div>

      {/* Exercise entries */}
      <div className="divide-y divide-zinc-50">
        {log.entries.length > 0 ? log.entries.map((entry, i) => (
          <ExerciseEntryRow key={i} entry={entry} imageBaseUrl={log.exerciseImageBaseUrl} />
        )) : (
          <p className="text-xs text-zinc-400 px-4 py-3">No exercise data</p>
        )}
      </div>

      {log.notes && (
        <div className="px-4 py-3 bg-zinc-50/40 border-t border-zinc-50">
          <p className="text-[10px] text-zinc-400 font-medium">Notes</p>
          <p className="text-xs text-zinc-600 mt-0.5">{log.notes}</p>
        </div>
      )}

      {log.ptReview && (
        <div className="px-4 py-3 bg-lime-50/40 border-t border-lime-100">
          <p className="text-[10px] text-lime-700 font-medium">PT Review</p>
          <p className="text-xs text-lime-800 mt-0.5">{log.ptReview}</p>
        </div>
      )}
    </div>
  );
}

function ExerciseEntryRow({ entry, imageBaseUrl }: { entry: LogEntry; imageBaseUrl: string }) {
  const { exercise, sets, note } = entry;
  const setKeys = Object.keys(sets);

  return (
    <div className="flex items-start gap-3 px-4 py-3">
      {/* Exercise image */}
      <div className="w-10 h-10 rounded-xl bg-zinc-100 shrink-0 overflow-hidden">
        {exercise?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={exercise.image} alt={exercise.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Dumbbell size={14} className="text-zinc-400" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-zinc-900 truncate">
          {exercise?.name ?? `Exercise #${entry.exerciseId}`}
        </p>
        {exercise?.secondaryInfo && (
          <p className="text-[10px] text-zinc-400 truncate">{exercise.secondaryInfo}</p>
        )}

        {/* Sets */}
        <div className="flex flex-wrap gap-1.5 mt-1.5">
          {setKeys.map((setKey) => {
            const s = sets[setKey];
            const rep = s?.Rep ?? s?.targetRep;
            const kg  = s?.Kg  ?? s?.targetKg;
            if (!rep && !kg) return null;
            return (
              <span key={setKey} className="text-[9px] font-semibold bg-zinc-100 text-zinc-600 px-1.5 py-0.5 rounded-md">
                {setKey}: {rep ? `${rep} reps` : ""}{rep && kg ? " × " : ""}{kg ? `${kg}kg` : ""}
              </span>
            );
          })}
        </div>
        {note && <p className="text-[10px] text-zinc-400 mt-1 italic">{note}</p>}
      </div>
    </div>
  );
}

// ─── Diet log card ────────────────────────────────────────────────────────────
const mealTypeColor: Record<MealLogDto["mealType"], string> = {
  breakfast: "bg-amber-50 text-amber-700 border-amber-100",
  lunch:     "bg-sky-50 text-sky-700 border-sky-100",
  dinner:    "bg-purple-50 text-purple-700 border-purple-100",
  snack:     "bg-zinc-50 text-zinc-600 border-zinc-100",
};

function MealCard({ meal }: { meal: MealLogDto }) {
  const totalCal = meal.data.reduce((a, f) => a + f.calories, 0);
  const totalPro = meal.data.reduce((a, f) => a + f.protein, 0);

  return (
    <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-50">
        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border capitalize ${mealTypeColor[meal.mealType]}`}>
          {meal.mealType}
        </span>
        <span className="text-[10px] text-zinc-400 flex-1">{meal.time}</span>
        <span className="text-[10px] font-bold text-zinc-700">{totalCal} kcal · {totalPro.toFixed(0)}g pro</span>
      </div>
      <div className="divide-y divide-zinc-50">
        {meal.data.map((food: FoodItemDto, i: number) => (
          <div key={i} className="flex items-center gap-3 px-4 py-2.5">
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-zinc-800 truncate">{food.name}</p>
              <p className="text-[10px] text-zinc-400">{food.purpose}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[10px] font-bold text-zinc-700">{food.calories} kcal</p>
              <p className="text-[9px] text-zinc-400">P:{food.protein}g · C:{food.carbs}g · F:{food.fat}g</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { client, workoutLogs, mealLogs, nutritionStatus, loading, error, refetch } = useClientDetail(id);

  const [activeTab, setActiveTab] = useState<"overview" | "workout" | "diet">("overview");
  const [showBodyMetricsModal, setShowBodyMetricsModal] = useState(false);
  const [showTargetsModal, setShowTargetsModal] = useState(false);
  const [reviewingLog, setReviewingLog] = useState<EnrichedWorkoutLog | null>(null);

  // Expose review modal trigger for child components
  if (typeof window !== "undefined") {
    (window as any).openReviewModal = (log: EnrichedWorkoutLog) => setReviewingLog(log);
  }

  const status = client ? deriveStatus(client.progress) : "On Track";
  const pct = client ? Math.round(client.progress * 100) : 0;

  if (error) {
    return (
      <div className="min-h-screen bg-[#f2f2f0] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-sm border border-zinc-100 p-8 max-w-sm w-full text-center">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={20} className="text-rose-500" />
          </div>
          <p className="text-sm font-black text-zinc-900 mb-1">Failed to load client</p>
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
    <div className="min-h-screen bg-[#f2f2f0] font-sans">
      <div className="max-w-5xl mx-auto p-6 space-y-5">

        {/* ── Header ── */}
        <div className="flex items-center gap-4">
          <Link href="/clients" className="w-9 h-9 rounded-xl bg-white border border-zinc-100 flex items-center justify-center text-zinc-500 hover:border-zinc-300 transition-all shadow-sm">
            <ArrowLeft size={14} />
          </Link>
          <div className="flex-1 min-w-0">
            <p className="text-zinc-400 text-xs font-medium">Client Detail</p>
            {loading ? <Skeleton className="h-8 w-48 mt-1" /> : (
              <h1 className="text-2xl font-black text-zinc-900 truncate">{client?.name}</h1>
            )}
          </div>
          <button onClick={() => refetch()} className="w-9 h-9 rounded-xl bg-white border border-zinc-100 flex items-center justify-center text-zinc-400 hover:border-zinc-300 transition-all shadow-sm">
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* ── Profile card ── */}
        {loading ? (
          <Skeleton className="h-36" />
        ) : client && (
          <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm p-6 flex items-start gap-5">
            {/* Avatar */}
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-black shrink-0 ${
              status === "Excellent" ? "bg-lime-400 text-zinc-900" :
              status === "At Risk"   ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-700"
            }`}>
              {client.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={client.avatarUrl} alt={client.name} className="w-full h-full rounded-2xl object-cover" />
              ) : getInitials(client.name)}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-lg font-black text-zinc-900">{client.name}</h2>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  status === "Excellent" ? "bg-lime-400 text-zinc-900" :
                  status === "At Risk"   ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-600"
                }`}>{status}</span>
              </div>
              <p className="text-xs text-zinc-400 mb-3">{client.email} · Joined {new Date(client.assignedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>

              {/* Progress bar */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2 bg-zinc-100 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${status === "At Risk" ? "bg-zinc-400" : "bg-lime-400"}`} style={{ width: `${pct}%` }} />
                </div>
                <span className="text-xs font-black text-zinc-700 shrink-0">{pct}% today</span>
              </div>
            </div>

            {/* Goal pill */}
            <div className="text-center shrink-0">
              <div className="bg-zinc-50 border border-zinc-100 rounded-2xl px-4 py-3">
                <p className="text-[10px] text-zinc-400 font-medium">Goal</p>
                <p className="text-xs font-black text-zinc-900 mt-0.5">{formatGoal(client.goal)}</p>
              </div>
            </div>
          </div>
        )}

        {/* ── Tabs ── */}
        <div className="flex gap-2 bg-white rounded-2xl p-1.5 border border-zinc-100 shadow-sm w-fit">
          {(["overview", "workout", "diet"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-xl text-xs font-bold capitalize transition-all ${
                activeTab === tab ? "bg-zinc-900 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-700"
              }`}
            >
              {tab === "workout" ? "Workout Log" : tab === "diet" ? "Diet Log" : "Overview"}
            </button>
          ))}
        </div>

        {/* ── Overview Tab ── */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Body metrics */}
            <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-xl bg-zinc-900 flex items-center justify-center">
                    <User size={12} className="text-lime-400" />
                  </div>
                  <p className="text-sm font-black text-zinc-900">Body Metrics</p>
                </div>
                {!loading && (
                  <button onClick={() => setShowBodyMetricsModal(true)} className="w-7 h-7 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 hover:text-zinc-900 transition-colors">
                    <Pencil size={12} />
                  </button>
                )}
              </div>
              {loading ? (
                <div className="space-y-2">{Array.from({length: 5}).map((_,i)=><Skeleton key={i} className="h-10" />)}</div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <StatChip label="Age" value={fmt(client?.age, " yrs")} icon={User} />
                  <StatChip label="Gender" value={capitalize(client?.gender)} icon={User} />
                  <StatChip label="Height" value={fmt(client?.heightCm, " cm")} icon={Activity} />
                  <StatChip label="Weight" value={fmt(client?.weightKg, " kg")} icon={Scale} />
                  <StatChip label="BMI" value={fmt(client?.bmi)} icon={Target} />
                  <StatChip label="Body Type" value={capitalize(client?.bodyType)} icon={Flame} />
                  <StatChip label="Fitness Level" value={capitalize(client?.fitnessLevel)} icon={Zap} />
                  <StatChip label="Workout / wk" value={fmt(client?.workoutFrequencyPerWeek, "x")} icon={Dumbbell} />
                </div>
              )}
            </div>

            {/* Nutrition targets */}
            <div className="space-y-4">
              <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-zinc-900 flex items-center justify-center">
                      <Target size={12} className="text-lime-400" />
                    </div>
                    <p className="text-sm font-black text-zinc-900">Nutrition Targets</p>
                  </div>
                  {!loading && (
                    <button onClick={() => setShowTargetsModal(true)} className="w-7 h-7 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 hover:text-zinc-900 transition-colors">
                      <Pencil size={12} />
                    </button>
                  )}
                </div>
                {loading ? (
                  <div className="space-y-2">{Array.from({length:4}).map((_,i)=><Skeleton key={i} className="h-10" />)}</div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <StatChip label="Calories" value={fmt(client?.targetCalories, " kcal")} icon={Flame} />
                    <StatChip label="Protein" value={fmt(client?.targetProtein, "g")} icon={Zap} />
                    <StatChip label="Carbs" value={fmt(client?.targetCarbs, "g")} icon={Wheat} />
                    <StatChip label="Fat" value={fmt(client?.targetFat, "g")} icon={Droplets} />
                    <StatChip label="Fiber" value={fmt(client?.targetFiber, "g")} icon={Salad} />
                    <StatChip label="Diet Pref." value={capitalize(client?.dietaryPreference)} icon={Salad} />
                  </div>
                )}
              </div>

              {/* Today's nutrition status */}
              {loading ? <Skeleton className="h-48" /> : <NutritionCard status={nutritionStatus} />}
            </div>

            {/* Injuries & preferences */}
            {!loading && (client?.injuries || client?.preferredWorkoutType) && (
              <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm p-5 md:col-span-2">
                <p className="text-sm font-black text-zinc-900 mb-3">Notes & Preferences</p>
                <div className="grid grid-cols-2 gap-4">
                  {client?.injuries && (
                    <div>
                      <p className="text-[10px] text-zinc-400 font-medium mb-1">Injuries / Limitations</p>
                      <p className="text-xs text-zinc-700">{client.injuries}</p>
                    </div>
                  )}
                  {client?.preferredWorkoutType && (
                    <div>
                      <p className="text-[10px] text-zinc-400 font-medium mb-1">Preferred Workout Type</p>
                      <p className="text-xs text-zinc-700 capitalize">{client.preferredWorkoutType}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Workout Log Tab ── */}
        {activeTab === "workout" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-black text-zinc-900">{workoutLogs.length} Workout Logs</p>
            <div className="flex items-center gap-2">
              <Link
                href={`/clients/${id}/split`}
                className="flex items-center gap-1.5 text-xs font-bold text-zinc-600 bg-white border border-zinc-100 px-3 py-2 rounded-xl hover:border-zinc-300 transition-all shadow-sm"
              >
                Weekly Split <ChevronRight size={12} />
              </Link>
              <Link
                href={`/clients/${id}/sessions`}
                className="flex items-center gap-1.5 text-xs font-bold text-zinc-600 bg-white border border-zinc-100 px-3 py-2 rounded-xl hover:border-zinc-300 transition-all shadow-sm"
              >
                Manage Sessions <ChevronRight size={12} />
              </Link>
            </div>
            </div>

            {loading && Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-32" />)}

            {!loading && workoutLogs.length === 0 && (
              <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm p-10 text-center">
                <div className="w-12 h-12 rounded-2xl bg-zinc-100 flex items-center justify-center mx-auto mb-3">
                  <Dumbbell size={20} className="text-zinc-400" />
                </div>
                <p className="text-sm font-bold text-zinc-600">No workout logs yet</p>
                <p className="text-xs text-zinc-400 mt-1">This client hasn't logged any workouts.</p>
              </div>
            )}

            {!loading && workoutLogs.map((log) => <WorkoutLogCard key={log.id} log={log} />)}
          </div>
        )}

        {/* ── Diet Log Tab ── */}
        {activeTab === "diet" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-black text-zinc-900">{mealLogs.length} Meals Today</p>
            </div>

            {loading && Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-28" />)}

            {!loading && mealLogs.length === 0 && (
              <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm p-10 text-center">
                <div className="w-12 h-12 rounded-2xl bg-zinc-100 flex items-center justify-center mx-auto mb-3">
                  <Salad size={20} className="text-zinc-400" />
                </div>
                <p className="text-sm font-bold text-zinc-600">No meals logged today</p>
                <p className="text-xs text-zinc-400 mt-1">This client hasn't logged any meals for today.</p>
              </div>
            )}

            {!loading && mealLogs.map((meal) => <MealCard key={meal.id} meal={meal} />)}

            {!loading && nutritionStatus && (
              <NutritionCard status={nutritionStatus} />
            )}
          </div>
        )}

        {/* ── Modals ── */}
        {client && showBodyMetricsModal && (
          <EditBodyMetricsModal 
            client={client} 
            onClose={() => setShowBodyMetricsModal(false)} 
            onSuccess={() => { setShowBodyMetricsModal(false); refetch(); }} 
          />
        )}

        {client && showTargetsModal && (
          <EditNutritionTargetsModal 
            client={client} 
            onClose={() => setShowTargetsModal(false)} 
            onSuccess={() => { setShowTargetsModal(false); refetch(); }} 
          />
        )}

        {reviewingLog && (
          <ReviewWorkoutLogModal 
            log={reviewingLog} 
            onClose={() => setReviewingLog(null)} 
            onSuccess={() => { setReviewingLog(null); refetch(); }} 
          />
        )}

      </div>
    </div>
  );
}

// ─── Modal: Edit Body Metrics ────────────────────────────────────────────────
function EditBodyMetricsModal({ client, onClose, onSuccess }: { client: DetailedClientDto; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<SaveBodyMetricsPayload>({
    age: client.age ?? 0,
    gender: (client.gender as any) ?? "male",
    heightCm: client.heightCm ?? 0,
    weightKg: client.weightKg ?? 0,
    bodyType: (client.bodyType as any) ?? "mesomorph",
    goal: (client.goal as any) ?? "general_fitness",
    goalWeightKg: client.weightKg ?? 0, // Default to current weight
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      await patchClientBodyMetrics(client.id, formData);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update metrics.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-zinc-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-50 flex items-center justify-between bg-zinc-50 lg:bg-white">
          <h2 className="text-lg font-black text-zinc-900">Edit Body Metrics</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:bg-zinc-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
          {error && <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-[11px] font-bold">{error}</div>}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider ml-1">Age</label>
              <input type="number" required value={formData.age} onChange={e => setFormData({...formData, age: Number(e.target.value)})} className="w-full bg-zinc-50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-zinc-900" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider ml-1">Gender</label>
              <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value as any})} className="w-full bg-zinc-50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-zinc-900">
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider ml-1">Height (cm)</label>
              <input type="number" required value={formData.heightCm} onChange={e => setFormData({...formData, heightCm: Number(e.target.value)})} className="w-full bg-zinc-50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-zinc-900" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider ml-1">Weight (kg)</label>
              <input type="number" required value={formData.weightKg} onChange={e => setFormData({...formData, weightKg: Number(e.target.value)})} className="w-full bg-zinc-50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-zinc-900" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider ml-1">Goal</label>
            <select value={formData.goal} onChange={e => setFormData({...formData, goal: e.target.value as any})} className="w-full bg-zinc-50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-zinc-900">
              <option value="weight_loss">Weight Loss</option>
              <option value="muscle_gain">Muscle Gain</option>
              <option value="endurance">Endurance</option>
              <option value="flexibility">Flexibility</option>
              <option value="general_fitness">General Fitness</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider ml-1">Body Type</label>
            <select value={formData.bodyType} onChange={e => setFormData({...formData, bodyType: e.target.value as any})} className="w-full bg-zinc-50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-zinc-900">
              <option value="ectomorph">Ectomorph</option>
              <option value="mesomorph">Mesomorph</option>
              <option value="endomorph">Endomorph</option>
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3.5 text-xs font-bold border border-zinc-200 rounded-2xl hover:bg-zinc-50 transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 py-3.5 text-xs font-black bg-zinc-900 text-white rounded-2xl hover:bg-zinc-700 transition-all disabled:opacity-50">
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Modal: Edit Nutrition Targets ───────────────────────────────────────────
function EditNutritionTargetsModal({ client, onClose, onSuccess }: { client: DetailedClientDto; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<SaveTargetsPayload>({
    targetCalories: client.targetCalories ?? 0,
    targetProtein: client.targetProtein ?? 0,
    targetCarbs: client.targetCarbs ?? 0,
    targetFat: client.targetFat ?? 0,
    targetFiber: client.targetFiber ?? 0,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      await patchClientNutritionTargets(client.id, formData);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update targets.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-zinc-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-50 flex items-center justify-between bg-zinc-50 lg:bg-white">
          <h2 className="text-lg font-black text-zinc-900">Edit Nutrition Targets</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:bg-zinc-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
          {error && <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-[11px] font-bold">{error}</div>}

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider ml-1">Daily Calories (kcal)</label>
            <input type="number" required value={formData.targetCalories} onChange={e => setFormData({...formData, targetCalories: Number(e.target.value)})} className="w-full bg-zinc-50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-zinc-900" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider ml-1">Protein (g)</label>
              <input type="number" required value={formData.targetProtein} onChange={e => setFormData({...formData, targetProtein: Number(e.target.value)})} className="w-full bg-zinc-50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-zinc-900" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider ml-1">Carbs (g)</label>
              <input type="number" required value={formData.targetCarbs} onChange={e => setFormData({...formData, targetCarbs: Number(e.target.value)})} className="w-full bg-zinc-50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-zinc-900" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider ml-1">Fat (g)</label>
              <input type="number" required value={formData.targetFat} onChange={e => setFormData({...formData, targetFat: Number(e.target.value)})} className="w-full bg-zinc-50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-zinc-900" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider ml-1">Fiber (g)</label>
              <input type="number" required value={formData.targetFiber} onChange={e => setFormData({...formData, targetFiber: Number(e.target.value)})} className="w-full bg-zinc-50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-zinc-900" />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3.5 text-xs font-bold border border-zinc-200 rounded-2xl hover:bg-zinc-50 transition-colors">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 py-3.5 text-xs font-black bg-zinc-900 text-white rounded-2xl hover:bg-zinc-700 transition-all disabled:opacity-50">
              {loading ? "Saving..." : "Save Targets"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Modal: Review Workout Log ───────────────────────────────────────────────
function ReviewWorkoutLogModal({ log, onClose, onSuccess }: { log: EnrichedWorkoutLog; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState(log.ptReview ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      await patchWorkoutLogReview(log.id, review);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save review.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-zinc-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-zinc-900 flex items-center justify-center">
              <Star size={12} className="text-lime-400 fill-lime-400" />
            </div>
            <h2 className="text-lg font-black text-zinc-900">Review Workout</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:bg-zinc-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Trainer Feedback</label>
              <span className="text-[10px] text-zinc-400 font-bold">{review.length}/500</span>
            </div>
            <textarea
              required
              autoFocus
              maxLength={500}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="e.g. Great focus on form today! Increase weight on the last set next time."
              className="w-full bg-zinc-50 border-none rounded-2xl px-5 py-4 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-zinc-900 min-h-[160px] resize-none placeholder:text-zinc-300"
            />
          </div>

          {error && <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-[11px] font-bold">{error}</div>}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3.5 text-xs font-bold border border-zinc-200 rounded-2xl hover:bg-zinc-50 transition-colors">Cancel</button>
            <button type="submit" disabled={loading || !review.trim()} className="flex-1 py-3.5 text-xs font-black bg-zinc-900 text-white rounded-2xl hover:bg-zinc-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? "Saving..." : "Save Review"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

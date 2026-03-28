"use client";

import { use, useState } from "react";
import { getClient, getWorkoutLog, type WorkoutLog } from "@/lib/data";
import Link from "next/link";
import {
  ArrowLeft, Dumbbell, Star, Clock, Edit2, Check, X,
} from "lucide-react";

// ─── Review Modal ─────────────────────────────────────────────────────────────
function ReviewModal({
  log,
  existing,
  onSave,
  onClose,
}: {
  log: WorkoutLog;
  existing?: { text: string; rating: number };
  onSave: (id: number, text: string, rating: number) => void;
  onClose: () => void;
}) {
  const [text, setText] = useState(existing?.text ?? "");
  const [rating, setRating] = useState(existing?.rating ?? log.rating ?? 5);

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100">
          <div>
            <p className="text-sm font-black text-zinc-900">Trainer Review</p>
            <p className="text-[11px] text-zinc-400">{log.sessionName} · {log.date}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full border border-zinc-100 flex items-center justify-center text-zinc-400 hover:bg-zinc-50">
            <X size={14} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <p className="text-xs font-semibold text-zinc-600 mb-2">Rating</p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} onClick={() => setRating(s)}>
                  <Star size={24} className={`transition-all ${s <= rating ? "text-lime-400 fill-lime-400 scale-110" : "text-zinc-200 fill-zinc-200"}`} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-600 mb-2">Feedback</p>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              placeholder="Write your feedback for this workout session..."
              className="w-full text-sm text-zinc-700 border border-zinc-200 rounded-xl px-4 py-3 resize-none focus:outline-none focus:border-lime-300 focus:ring-2 focus:ring-lime-100 transition-all placeholder:text-zinc-400"
            />
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={onClose} className="text-xs font-semibold text-zinc-500 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 px-4 py-2 rounded-full transition-colors">
              Cancel
            </button>
            <button
              onClick={() => { onSave(log.id, text, rating); onClose(); }}
              className="flex items-center gap-1.5 text-xs font-bold text-white bg-zinc-900 hover:bg-zinc-700 px-4 py-2 rounded-full transition-colors"
            >
              <Check size={11} /> Save Review
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function WorkoutLogDetailPage({ params }: { params: Promise<{ id: string; logId: string }> }) {
  const { id, logId } = use(params);
  const client = getClient(Number(id));
  const log = getWorkoutLog(Number(id), Number(logId));

  const [review, setReview] = useState<{ text: string; rating: number } | null>(() => {
    if (log?.trainerReview) return { text: log.trainerReview, rating: log.rating ?? 5 };
    return null;
  });
  const [showModal, setShowModal] = useState(false);

  if (!client || !log) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#f2f2f0]">
        <div className="text-center">
          <p className="text-2xl font-black text-zinc-900">Workout Log not found</p>
          <Link href={`/clients/${id}`} className="mt-4 inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-800">
            <ArrowLeft size={14} /> Back to Client
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f2f2f0] font-sans">
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">

        {/* ── Header ── */}
        <div className="flex items-center justify-between bg-white px-6 py-5 rounded-3xl border border-zinc-100 shadow-sm">
          <div className="flex items-center gap-4">
            <Link href={`/clients/${client.id}`} className="w-10 h-10 rounded-full bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 hover:bg-zinc-900 hover:text-white transition-all">
              <ArrowLeft size={16} />
            </Link>
            <div>
              <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">{client.name} · Workout Log</p>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-black text-zinc-900">{log.sessionName}</h1>
                <Link
                  href={`/clients/${client.id}/sessions`}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 rounded-lg text-[10px] font-bold transition-colors"
                >
                  <Edit2 size={10} /> Edit Session
                </Link>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <p className="text-sm font-black text-zinc-900">{log.date}</p>
            <p className="text-[10px] text-zinc-400 font-medium flex items-center gap-1">
              <Clock size={10} /> {log.duration} duration
            </p>
          </div>
        </div>

        {/* ── Main Content Grid ── */}
        <div className="grid grid-cols-3 gap-6">
          
          {/* Exercises Table (Col 1 & 2) */}
          <div className="col-span-2 space-y-4">
            <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-zinc-50 bg-zinc-50/30">
                <p className="text-xs font-black text-zinc-900 uppercase tracking-widest">Exercise Breakdown</p>
              </div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-zinc-50">
                    {["Exercise", "Set", "Reps", "Weight", "Done"].map((h) => (
                      <th key={h} className="text-left text-[10px] font-semibold text-zinc-400 px-6 py-3 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {log.exercises.flatMap((ex) =>
                    ex.sets.map((s) => (
                      <tr key={`${ex.name}-${s.set}`} className="hover:bg-zinc-50/60 transition-colors">
                        <td className="px-6 py-3 font-semibold text-zinc-800">{s.set === 1 ? ex.name : ""}</td>
                        <td className="px-6 py-3 text-zinc-400 text-[10px]">Set {s.set}</td>
                        <td className="px-6 py-3 text-zinc-700 font-bold">{s.reps}</td>
                        <td className="px-6 py-3 text-zinc-600 font-medium">{s.weight}</td>
                        <td className="px-6 py-3">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black ${s.completed ? "bg-lime-400 text-zinc-900" : "bg-zinc-100 text-zinc-300"}`}>
                            {s.completed ? "✓" : "–"}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              {log.exercises.length === 0 && (
                <p className="p-8 text-center text-zinc-400 text-xs italic">No exercises logged for this session.</p>
              )}
            </div>
          </div>

          {/* Trainer Review Card (Col 3) */}
          <div className="space-y-4">
            <div className="bg-zinc-900 rounded-3xl p-6 shadow-xl relative overflow-hidden">
               {/* Accent pattern */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-lime-400/5 rounded-full -mr-12 -mt-12" />
              
              <div className="flex items-center justify-between mb-6">
                <p className="text-[10px] font-black text-lime-400 uppercase tracking-widest">Trainer Review</p>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={11} className={s <= (review?.rating ?? 0) ? "text-lime-400 fill-lime-400" : "text-zinc-700 fill-zinc-700"} />
                  ))}
                </div>
              </div>

              {review ? (
                <div className="space-y-4">
                  <p className="text-sm text-zinc-300 italic leading-relaxed">"{review.text}"</p>
                  <button
                    onClick={() => setShowModal(true)}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-zinc-800 text-white text-xs font-bold hover:bg-zinc-700 transition-colors border border-zinc-800"
                  >
                    <Edit2 size={12} /> Edit Feedback
                  </button>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-zinc-500 text-xs mb-6">No assessment provided for this session yet.</p>
                  <button
                    onClick={() => setShowModal(true)}
                    className="w-full py-4 rounded-2xl bg-lime-400 text-zinc-900 text-xs font-black hover:bg-lime-300 transition-colors shadow-lg shadow-lime-400/10"
                  >
                    Add Performance Review
                  </button>
                </div>
              )}
            </div>

            {/* Stats Card */}
            <div className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm">
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-4">Quick Insights</p>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500">Exercises</span>
                  <span className="text-sm font-black text-zinc-900">{log.exercises.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500">Total Sets</span>
                  <span className="text-sm font-black text-zinc-900">{log.exercises.reduce((a, e) => a + e.sets.length, 0)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500">Completion</span>
                  <span className="text-sm font-black text-lime-600">
                    {Math.round((log.exercises.reduce((a, e) => a + e.sets.filter(s => s.completed).length, 0) / (log.exercises.reduce((a, e) => a + e.sets.length, 0) || 1)) * 100)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Review Modal ── */}
      {showModal && (
        <ReviewModal
          log={log}
          existing={review ?? undefined}
          onSave={(id, text, rating) => {
            setReview({ text, rating });
            setShowModal(false);
          }}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

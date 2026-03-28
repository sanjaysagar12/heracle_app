"use client";

import { useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Dumbbell, Plus, Trash2, Pencil, 
  ChevronRight, ChevronDown, Save, X, Search,
  Activity, Zap, Target, AlertCircle, Loader2,
  CheckCircle2, Info, Clock, Weight, Repeat
} from "lucide-react";
import { useClientSessions } from "@/lib/hooks/useClientSessions";
import type { EnrichedSession } from "@/lib/hooks/useClientSessions";
import type { ExerciseDto } from "@/lib/types/trainer";

// ─── Constants ───────────────────────────────────────────────────────────────
const CATEGORIES = ["Strength", "Cardio", "HIIT", "Flexibility", "Yoga", "Chest", "Back", "Legs", "Arms", "Shoulders", "Core"];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function Skeleton({ className }: { className?: string }) {
  return <div className={`bg-zinc-100 rounded-xl animate-pulse ${className ?? ""}`} />;
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function SessionManagementPage() {
  const { id } = useParams<{ id: string }>();
  const { sessions, exercises, loading, error, refetch, addSession, editSession, removeSession } = useClientSessions(id);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<EnrichedSession | null>(null);

  const handleOpenAdd = () => {
    setEditingSession(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (session: EnrichedSession) => {
    setEditingSession(session);
    setIsModalOpen(true);
  };

  const handleDelete = async (sessionId: number) => {
    if (!confirm("Are you sure you want to delete this session?")) return;
    try {
      await removeSession(sessionId);
    } catch (err) {
      alert("Failed to delete session");
    }
  };

  return (
    <div className="min-h-screen bg-[#f2f2f0] font-sans pb-20">
      <div className="max-w-4xl mx-auto p-6 space-y-6">

        {/* ── Header ── */}
        <div className="flex items-center gap-4">
          <Link href={`/clients/${id}`} className="w-9 h-9 rounded-xl bg-white border border-zinc-100 flex items-center justify-center text-zinc-500 hover:border-zinc-300 transition-all shadow-sm">
            <ArrowLeft size={14} />
          </Link>
          <div className="flex-1 min-w-0">
            <p className="text-zinc-400 text-xs font-medium">Session Management</p>
            <h1 className="text-2xl font-black text-zinc-900 truncate">Workout Plans</h1>
          </div>
          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-xl text-xs font-black hover:bg-zinc-700 transition-all shadow-md"
          >
            <Plus size={14} /> Create Session
          </button>
        </div>

        {/* ── Content ── */}
        {loading ? (
          <div className="space-y-4">
            {Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-28" />)}
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-100 rounded-3xl p-8 text-center">
            <AlertCircle size={24} className="text-rose-500 mx-auto mb-3" />
            <p className="text-sm font-black text-rose-900">Failed to load sessions</p>
            <p className="text-xs text-rose-600/70 mt-1 mb-5">{error}</p>
            <button onClick={refetch} className="px-6 py-2 bg-rose-500 text-white text-xs font-bold rounded-xl hover:bg-rose-600 transition-all">Retry</button>
          </div>
        ) : sessions.length === 0 ? (
          <div className="bg-white rounded-[32px] border border-zinc-100 shadow-sm p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-zinc-50 flex items-center justify-center mx-auto mb-4 text-zinc-300">
              <Dumbbell size={32} />
            </div>
            <h3 className="text-lg font-black text-zinc-900">No workout plans yet</h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-xs mx-auto">Build high-impact workout sessions for your client to follow in the mobile app.</p>
            <button 
              onClick={handleOpenAdd}
              className="mt-6 px-6 py-2.5 bg-zinc-900 text-white text-xs font-black rounded-xl hover:bg-zinc-700 transition-all"
            >
              Build Your First Plan
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {sessions.map((session) => (
              <SessionCard 
                key={session.id} 
                session={session} 
                exercises={exercises}
                onEdit={() => handleOpenEdit(session)}
                onDelete={() => handleDelete(session.id)}
              />
            ))}
          </div>
        )}

      </div>

      {/* ── Multi-Step Upsert Modal ── */}
      {isModalOpen && (
        <UpsertSessionModal 
          clientId={id}
          exercises={exercises}
          editingSession={editingSession}
          onClose={() => setIsModalOpen(false)}
          onSave={async (data) => {
            if (editingSession) {
              await editSession(editingSession.id, data);
            } else {
              await addSession(data);
            }
            setIsModalOpen(false);
          }}
        />
      )}
    </div>
  );
}

// ─── Sub-component: Session Card ─────────────────────────────────────────────
function SessionCard({ session, exercises, onEdit, onDelete }: { session: EnrichedSession; exercises: ExerciseDto[]; onEdit: () => void; onDelete: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const exerciseCount = session.logData.length;

  return (
    <div className="bg-white rounded-[32px] border border-zinc-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
      <div className="p-6 flex items-start gap-5">
        <div className="w-14 h-14 rounded-2xl bg-zinc-900 flex items-center justify-center shrink-0 shadow-lg">
          <Activity size={22} className="text-lime-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1.5">
            <h3 className="text-lg font-black text-zinc-900 truncate">{session._name}</h3>
            <span className="text-[10px] text-zinc-400 font-bold bg-zinc-50 px-2 py-0.5 rounded-md border border-zinc-100 whitespace-nowrap">
              {exerciseCount} {exerciseCount === 1 ? "Exercise" : "Exercises"}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {session._category.map(cat => (
              <span key={cat} className="text-[10px] font-bold text-zinc-500 bg-zinc-100/50 px-2 py-0.5 rounded-md uppercase tracking-wider">{cat}</span>
            ))}
          </div>
        </div>
        <div className="flex gap-2 shrink-0 self-center">
          <button onClick={onEdit} className="w-10 h-10 rounded-xl bg-zinc-50 flex items-center justify-center text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-all border border-transparent hover:border-zinc-200">
            <Pencil size={15} />
          </button>
          <button onClick={onDelete} className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-300 hover:text-rose-500 hover:bg-rose-100 transition-all border border-transparent hover:border-rose-200">
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <button 
        onClick={() => setExpanded(!expanded)}
        className="w-full px-6 py-4 border-t border-zinc-50 flex items-center justify-between text-xs font-black text-zinc-400 hover:bg-zinc-50/50 transition-colors uppercase tracking-widest"
      >
        <span>{expanded ? "Hide Details" : "Expand Plan"}</span>
        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>

      {expanded && (
        <div className="px-6 pb-6 pt-2 space-y-3">
          {session.logData.map((ex: any, i: number) => {
            const exerciseId = ex["exercise id"] || ex.exerciseId;
            const exerciseInfo = exercises.find(e => e.id === exerciseId);
            const totalSets = Object.keys(ex).filter(key => key.startsWith("set")).length;

            return (
              <div key={i} className="p-4 rounded-2xl bg-zinc-50/50 flex items-center justify-between group hover:bg-zinc-50 transition-all">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-zinc-400 overflow-hidden shrink-0 border border-zinc-100">
                     {exerciseInfo?.image ? <img src={exerciseInfo.image} className="w-full h-full object-cover" /> : <Dumbbell size={16} />}
                   </div>
                   <div className="min-w-0">
                     <p className="text-sm font-black text-zinc-900 leading-none truncate">{exerciseInfo?.name || `Exercise #${exerciseId}`}</p>
                     <p className="text-[10px] text-zinc-400 font-bold mt-1 uppercase tracking-tighter">{exerciseInfo?.secondaryInfo || 'Workout'}</p>
                   </div>
                </div>
                <div className="flex gap-4 items-center shrink-0">
                   <div className="text-right">
                      <p className="text-[9px] text-zinc-400 font-black uppercase leading-none mb-1">Total Sets</p>
                      <p className="text-sm font-black text-zinc-900">{totalSets || 1}</p>
                   </div>
                   <div className="w-8 h-8 rounded-lg bg-zinc-900/5 flex items-center justify-center text-zinc-400 hover:text-zinc-600 cursor-pointer">
                      <Info size={14} />
                   </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Modal Implementation (Multi-Step) ───────────────────────────────────────
type Step = 'selection' | 'configuration' | 'metadata';

interface SetConfig {
  targetRep?: number;
  targetKg?: number;
  targetTime?: number;
}

interface ExerciseConfig {
  exerciseId: number;
  exercise: ExerciseDto;
  sets: SetConfig[];
}

function UpsertSessionModal({ clientId, exercises, editingSession, onClose, onSave }: { 
  clientId: string; 
  exercises: ExerciseDto[]; 
  editingSession: EnrichedSession | null; 
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
}) {
  const [step, setStep] = useState<Step>(editingSession ? 'configuration' : 'selection');
  
  // Selection State
  const [selectedIds, setSelectedIds] = useState<Set<number>>(
    new Set(editingSession?.logData.map((ex: any) => ex["exercise id"] || ex.exerciseId) || [])
  );
  const [searchTerm, setSearchTerm] = useState("");

  // Configuration State
  const [configs, setConfigs] = useState<ExerciseConfig[]>(() => {
    if (!editingSession) return [];
    return editingSession.logData.map((ex: any) => {
      const exerciseId = ex["exercise id"] || ex.exerciseId;
      const exercise = exercises.find(e => e.id === exerciseId)!;
      const setKeys = Object.keys(ex).filter(k => k.startsWith("set"));
      return {
        exerciseId,
        exercise,
        sets: setKeys.map(k => ({
          targetRep: ex[k].targetRep,
          targetKg: ex[k].targetKg,
          targetTime: ex[k].targetTime
        }))
      };
    });
  });

  // Metadata State
  const [name, setName] = useState(editingSession?._name ?? "");
  const [selectedCats, setSelectedCats] = useState<string[]>(editingSession?._category ?? []);
  const [isSaving, setIsSaving] = useState(false);

  // ── Derived ──
  const filteredLibrary = useMemo(() => 
    exercises.filter(ex => ex.name.toLowerCase().includes(searchTerm.toLowerCase())),
    [exercises, searchTerm]
  );

  // ── Handlers ──
  const toggleSelection = (ex: ExerciseDto) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(ex.id)) {
      newSet.delete(ex.id);
    } else {
      newSet.add(ex.id);
    }
    setSelectedIds(newSet);
  };

  const proceedToConfig = () => {
    // Sync configs with selected IDs
    const currentIds = Array.from(selectedIds);
    const newConfigs = currentIds.map(id => {
      const existing = configs.find(c => c.exerciseId === id);
      if (existing) return existing;
      const exercise = exercises.find(e => e.id === id)!;
      return { 
        exerciseId: id, 
        exercise, 
        sets: [getDefaultSet(exercise.exerciseType)] 
      };
    });
    setConfigs(newConfigs);
    setStep('configuration');
  };

  const getDefaultSet = (type: string): SetConfig => {
    if (type === 'TIME') return { targetTime: 60 };
    if (type === 'REPS_ONLY') return { targetRep: 12 };
    return { targetRep: 10, targetKg: 20 }; // Default REPS_WEIGHT
  };

  const addSet = (exId: number) => {
    setConfigs(prev => prev.map(c => {
      if (c.exerciseId === exId) {
        return { ...c, sets: [...c.sets, getDefaultSet(c.exercise.exerciseType)] };
      }
      return c;
    }));
  };

  const removeSet = (exId: number, setIdx: number) => {
    setConfigs(prev => prev.map(c => {
      if (c.exerciseId === exId) {
        const newSets = c.sets.filter((_, i) => i !== setIdx);
        return { ...c, sets: newSets.length ? newSets : [getDefaultSet(c.exercise.exerciseType)] };
      }
      return c;
    }));
  };

  const updateSetInput = (exId: number, setIdx: number, field: keyof SetConfig, value: number) => {
    setConfigs(prev => prev.map(c => {
      if (c.exerciseId === exId) {
        const newSets = [...c.sets];
        newSets[setIdx] = { ...newSets[setIdx], [field]: value };
        return { ...c, sets: newSets };
      }
      return c;
    }));
  };

  const toggleCat = (cat: string) => {
    setSelectedCats(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]);
  };

  const handleFinalSubmit = async () => {
    if (!name.trim()) return alert("Please enter a session name");
    setIsSaving(true);
    try {
      const sessionData = configs.map(c => {
        const data: any = { "exercise id": c.exerciseId };
        c.sets.forEach((set, idx) => {
          data[`set${idx + 1}`] = set;
        });
        return data;
      });
      await onSave({ name, category: selectedCats, sessionData });
    } catch (err) {
      alert("Failed to save session");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white rounded-[40px] w-full max-w-2xl max-h-[90vh] shadow-[0_32px_120px_-20px_rgba(0,0,0,0.3)] border border-zinc-100 flex flex-col overflow-hidden ring-1 ring-zinc-900/5">
        
        {/* Progress Bar Header */}
        <div className="px-10 pt-8 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${step === 'selection' ? 'bg-zinc-900 w-8' : 'bg-zinc-200'}`} />
            <div className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${step === 'configuration' ? 'bg-zinc-900 w-8' : step === 'metadata' ? 'bg-zinc-900' : 'bg-zinc-200'}`} />
            <div className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${step === 'metadata' ? 'bg-zinc-900 w-8' : 'bg-zinc-200'}`} />
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-2xl flex items-center justify-center text-zinc-400 hover:bg-zinc-50 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Dynamic Content */}
        <div className="flex-1 overflow-y-auto px-10 pb-8 scrollbar-hide">
          
          {step === 'selection' && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
               <div>
                 <h2 className="text-2xl font-black text-zinc-900 mb-1">Select Exercises</h2>
                 <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">Build your workout library</p>
               </div>
               
               <div className="relative">
                 <input 
                   value={searchTerm}
                   onChange={e => setSearchTerm(e.target.value)}
                   placeholder="Search all exercises..."
                   className="w-full bg-zinc-50 border-none rounded-2xl px-12 py-4 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-zinc-900 placeholder:text-zinc-300"
                 />
                 <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-24">
                  {filteredLibrary.map(ex => {
                    const selected = selectedIds.has(ex.id);
                    return (
                      <button 
                        key={ex.id}
                        onClick={() => toggleSelection(ex)}
                        className={`p-4 rounded-[24px] border transition-all text-left flex items-start gap-3 relative group overflow-hidden ${
                          selected 
                            ? 'border-zinc-900 bg-zinc-900 shadow-xl' 
                            : 'border-zinc-100 bg-white hover:border-zinc-300'
                        }`}
                      >
                         <div className={`w-12 h-12 rounded-xl shrink-0 flex items-center justify-center transition-all ${selected ? 'bg-zinc-800' : 'bg-zinc-50'}`}>
                           {ex.image ? <img src={ex.image} className="w-full h-full object-cover rounded-xl" /> : <Dumbbell size={18} className={selected ? 'text-lime-400' : 'text-zinc-300'} />}
                         </div>
                         <div className="min-w-0 pr-6">
                           <p className={`text-sm font-black transition-colors truncate ${selected ? 'text-white' : 'text-zinc-900'}`}>{ex.name}</p>
                           <p className={`text-[9px] font-bold uppercase tracking-tight mt-1 transition-colors ${selected ? 'text-zinc-400' : 'text-zinc-400'}`}>{ex.secondaryInfo || 'Workout'}</p>
                         </div>
                         {selected && (
                           <CheckCircle2 size={16} className="absolute top-4 right-4 text-lime-400" />
                         )}
                         {selected && (
                           <div className="absolute inset-0 bg-gradient-to-tr from-lime-400/10 to-transparent pointer-events-none" />
                         )}
                      </button>
                    )
                  })}
               </div>
            </div>
          )}

          {step === 'configuration' && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-500 pt-2">
               <div>
                  <h2 className="text-2xl font-black text-zinc-900 mb-1">Set Targets</h2>
                  <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">Adjust intensity for {configs.length} items</p>
               </div>

               <div className="space-y-6 pb-24">
                 {configs.map((config, exIdx) => (
                   <div key={config.exerciseId} className="bg-white rounded-[32px] border border-zinc-100 shadow-sm overflow-hidden flex flex-col">
                      {/* Card Header matching image */}
                      <div className="p-6 flex items-center justify-between pb-4">
                        <div className="flex items-center gap-4">
                           <div className="w-14 h-14 rounded-2xl bg-zinc-50 flex items-center justify-center border border-zinc-100 shrink-0 overflow-hidden">
                             {config.exercise.image ? <img src={config.exercise.image} className="w-full h-full object-cover" /> : <Dumbbell size={20} className="text-zinc-300" />}
                           </div>
                           <div>
                             <h4 className="text-lg font-black text-zinc-900 leading-none mb-1">{config.exercise.name}</h4>
                             <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">{config.exercise.secondaryInfo || 'Workout'}</p>
                           </div>
                        </div>
                        <div className="w-10 h-10 rounded-2xl bg-zinc-50 flex items-center justify-center text-zinc-300">
                           <Activity size={18} />
                        </div>
                      </div>

                      {/* Set Grid Header */}
                      <div className="px-8 flex items-center text-[10px] font-black text-zinc-300 uppercase tracking-widest mb-2">
                         <div className="w-12">Set</div>
                         <div className="flex-1 grid grid-cols-2 gap-4 ml-6 uppercase">
                            {config.exercise.exerciseType === 'TIME' ? (
                               <div className="col-span-2 text-center pr-12">Target Time (sec)</div>
                            ) : config.exercise.exerciseType === 'REPS_ONLY' ? (
                               <div className="col-span-2 text-center pr-12">Target Reps</div>
                            ) : (
                               <>
                                 <div className="text-center">Target kg</div>
                                 <div className="text-center">Target Reps</div>
                               </>
                            )}
                         </div>
                      </div>

                      {/* Sets Mapping */}
                      <div className="px-8 space-y-3 mb-6">
                        {config.sets.map((set, setIdx) => (
                          <div key={setIdx} className="flex items-center gap-6 group">
                             <div className="w-12 text-sm font-black text-zinc-900 pl-2">{setIdx+1}</div>
                             <div className="flex-1 grid grid-cols-2 gap-4">
                                {config.exercise.exerciseType === 'TIME' ? (
                                   <input 
                                     type="number"
                                     value={set.targetTime}
                                     onChange={(e) => updateSetInput(config.exerciseId, setIdx, 'targetTime', Number(e.target.value))}
                                     placeholder="sec"
                                     className="col-span-2 bg-zinc-50 border-none rounded-[18px] h-14 text-center text-base font-black text-zinc-900 focus:ring-2 focus:ring-zinc-900 transition-all"
                                   />
                                ) : config.exercise.exerciseType === 'REPS_ONLY' ? (
                                   <input 
                                     type="number"
                                     value={set.targetRep}
                                     onChange={(e) => updateSetInput(config.exerciseId, setIdx, 'targetRep', Number(e.target.value))}
                                     placeholder="reps"
                                     className="col-span-2 bg-zinc-50 border-none rounded-[18px] h-14 text-center text-base font-black text-zinc-900 focus:ring-2 focus:ring-zinc-900 transition-all"
                                   />
                                ) : (
                                  <>
                                    <input 
                                      type="number"
                                      value={set.targetKg}
                                      onChange={(e) => updateSetInput(config.exerciseId, setIdx, 'targetKg', Number(e.target.value))}
                                      placeholder="kg"
                                      className="bg-zinc-50 border-none rounded-[18px] h-14 text-center text-base font-black text-zinc-900 focus:ring-2 focus:ring-zinc-900 transition-all"
                                    />
                                    <input 
                                      type="number"
                                      value={set.targetRep}
                                      onChange={(e) => updateSetInput(config.exerciseId, setIdx, 'targetRep', Number(e.target.value))}
                                      placeholder="reps"
                                      className="bg-zinc-50 border-none rounded-[18px] h-14 text-center text-base font-black text-zinc-900 focus:ring-2 focus:ring-zinc-900 transition-all"
                                    />
                                  </>
                                )}
                             </div>
                             <button 
                               type="button" 
                               onClick={() => removeSet(config.exerciseId, setIdx)}
                               className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-200 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all"
                             >
                                <Trash2 size={16} />
                             </button>
                          </div>
                        ))}
                      </div>

                      {/* Add Set Footer Button */}
                      <button 
                         type="button"
                         onClick={() => addSet(config.exerciseId)}
                         className="mx-8 mb-6 py-4 bg-zinc-50 rounded-[18px] flex items-center justify-center gap-2 text-xs font-black text-zinc-900 hover:bg-zinc-100 transition-all border border-zinc-100"
                      >
                         <Plus size={16} /> Add Set
                      </button>
                   </div>
                 ))}
               </div>
            </div>
          )}

          {step === 'metadata' && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-500 pt-2">
               <div>
                  <h2 className="text-2xl font-black text-zinc-900 mb-1">Finalize Plan</h2>
                  <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest">Identify your strategy</p>
               </div>

               <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-2 mb-2 block">Workout Name</label>
                    <input 
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="e.g. Hypertrophy: Push Day A"
                      className="w-full bg-zinc-50 border-none rounded-3xl px-6 py-5 text-base font-black text-zinc-900 focus:ring-2 focus:ring-zinc-900 transition-all shadow-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-2 mb-3 block">Focus Area (Category)</label>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map(cat => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => toggleCat(cat)}
                          className={`px-6 py-3 rounded-2xl text-xs font-black transition-all border ${
                            selectedCats.includes(cat) 
                              ? "bg-zinc-900 text-white border-zinc-900 shadow-xl scale-105" 
                              : "bg-white text-zinc-400 border-zinc-100 hover:border-zinc-300"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
               </div>

               <div className="bg-lime-400/10 border border-lime-400/20 rounded-3xl p-6 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-lime-400 flex items-center justify-center shrink-0">
                    <Zap size={18} className="text-zinc-900" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-zinc-900">Push to Client App</p>
                    <p className="text-[11px] text-zinc-600 font-medium leading-relaxed mt-0.5">Saving this plan will immediately make it available for the client to start their workout.</p>
                  </div>
               </div>
            </div>
          )}
        </div>

        {/* Modal Footer (Sticky navigation) */}
        <div className="px-10 py-8 bg-white border-t border-zinc-50 flex gap-4">
          <button 
            onClick={() => {
              if (step === 'metadata') setStep('configuration');
              else if (step === 'configuration') setStep('selection');
              else onClose();
            }}
            className="flex-1 py-5 text-xs font-black text-zinc-400 bg-white border border-zinc-200 rounded-[22px] hover:bg-zinc-50 transition-all uppercase tracking-widest"
          >
            {step === 'selection' ? 'Cancel' : 'Back'}
          </button>
          
          {step === 'selection' ? (
            <button 
              disabled={selectedIds.size === 0}
              onClick={proceedToConfig}
              className="flex-1 py-5 text-xs font-black text-white bg-zinc-900 rounded-[22px] hover:bg-zinc-800 transition-all shadow-[0_20px_40px_-10px_rgba(0,0,0,0.2)] disabled:opacity-50 uppercase tracking-widest flex items-center justify-center gap-2"
            >
              Configure ({selectedIds.size}) <ChevronRight size={16} />
            </button>
          ) : step === 'configuration' ? (
            <button 
              onClick={() => setStep('metadata')}
              className="flex-1 py-5 text-xs font-black text-white bg-zinc-900 rounded-[22px] hover:bg-zinc-800 transition-all shadow-[0_20px_40px_-10px_rgba(0,0,0,0.2)] uppercase tracking-widest flex items-center justify-center gap-2"
            >
              Session Details <ChevronRight size={16} />
            </button>
          ) : (
            <button 
              onClick={handleFinalSubmit}
              disabled={isSaving || !name.trim()}
              className="flex-1 py-5 text-xs font-black text-white bg-zinc-900 rounded-[22px] hover:bg-zinc-800 transition-all shadow-[0_20px_40px_-10px_rgba(0,0,0,0.2)] disabled:opacity-50 uppercase tracking-widest flex items-center justify-center gap-2"
            >
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Push Workout Plan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

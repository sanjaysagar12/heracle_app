/**
 * Data Layer — useClientDetail hook
 * Fetches client details, workout logs, exercises, and diet logs in parallel.
 * Enriches workout log entries with exercise metadata from the exercises list.
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import {
  fetchClientDetails,
  fetchClientWorkoutLogs,
  fetchAllExercises,
  fetchClientMeals,
  fetchClientNutritionalStatus,
} from "@/lib/api/trainer";
import type {
  DetailedClientDto,
  WorkoutLogDto,
  ExerciseDto,
  MealLogDto,
  DailyNutritionalStatusDto,
} from "@/lib/types/trainer";

// ─── Enriched workout log entry ───────────────────────────────────────────────
export interface LogEntry {
  exerciseId: number;
  exercise: ExerciseDto | null;     // null if not found in exercise list
  sets: Record<string, { Rep?: number; Kg?: number; targetRep?: number; targetKg?: number }>;
  note?: string;
}

export interface EnrichedWorkoutLog extends WorkoutLogDto {
  entries: LogEntry[];              // parsed + enriched logData
}

// ─── Parse raw logData JSON ───────────────────────────────────────────────────
function parseLogData(
  logData: Array<Record<string, unknown>>,
  exerciseMap: Map<number, ExerciseDto>,
): LogEntry[] {
  return logData.map((raw) => {
    const exerciseId = Number(raw["exercise id"] ?? raw["exerciseId"] ?? raw["id"] ?? 0);
    const sets: LogEntry["sets"] = {};

    for (const [key, value] of Object.entries(raw)) {
      if (key === "exercise id" || key === "exerciseId" || key === "id" || key === "note") continue;
      sets[key] = value as LogEntry["sets"][string];
    }

    return {
      exerciseId,
      exercise: exerciseMap.get(exerciseId) ?? null,
      sets,
      note: typeof raw.note === "string" ? raw.note : undefined,
    };
  });
}

// ─── Hook result ─────────────────────────────────────────────────────────────
export interface UseClientDetailResult {
  client: DetailedClientDto | null;
  workoutLogs: EnrichedWorkoutLog[];
  mealLogs: MealLogDto[];
  nutritionStatus: DailyNutritionalStatusDto | null;
  exercises: ExerciseDto[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useClientDetail(clientId: string): UseClientDetailResult {
  const [client, setClient] = useState<DetailedClientDto | null>(null);
  const [workoutLogs, setWorkoutLogs] = useState<EnrichedWorkoutLog[]>([]);
  const [mealLogs, setMealLogs] = useState<MealLogDto[]>([]);
  const [nutritionStatus, setNutritionStatus] = useState<DailyNutritionalStatusDto | null>(null);
  const [exercises, setExercises] = useState<ExerciseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    if (!clientId) return;
    try {
      setLoading(true);
      setError(null);

      // Fetch all in parallel for speed
      const [clientData, logsData, exercisesData, mealsData, statusData] = await Promise.allSettled([
        fetchClientDetails(clientId),
        fetchClientWorkoutLogs(clientId),
        fetchAllExercises(),
        fetchClientMeals(clientId),
        fetchClientNutritionalStatus(clientId),
      ]);

      // Client detail (required — throw if it fails)
      if (clientData.status === "rejected") {
        throw new Error(clientData.reason?.message ?? "Failed to load client details.");
      }
      setClient(clientData.value);

      // Build exercise lookup map
      const exList = exercisesData.status === "fulfilled" ? exercisesData.value : [];
      setExercises(exList);
      const exerciseMap = new Map<number, ExerciseDto>(exList.map((e) => [e.id, e]));

      // Enrich workout logs
      if (logsData.status === "fulfilled") {
        const enriched: EnrichedWorkoutLog[] = logsData.value.map((log) => ({
          ...log,
          entries: parseLogData(log.logData, exerciseMap),
        }));
        setWorkoutLogs(enriched);
      } else {
        console.warn("Workout logs fetch failed:", logsData.reason);
        setWorkoutLogs([]);
      }

      // Diet logs
      setMealLogs(mealsData.status === "fulfilled" ? mealsData.value : []);

      // Nutrition status
      setNutritionStatus(statusData.status === "fulfilled" ? statusData.value : null);

    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load client data.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { client, workoutLogs, mealLogs, nutritionStatus, exercises, loading, error, refetch: fetchAll };
}

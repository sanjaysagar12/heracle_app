"use client";

import { useState, useEffect, useCallback } from "react";
import { 
  fetchClientSessions, 
  fetchAllExercises, 
  createClientSession, 
  updateClientSession, 
  deleteClientSession,
  CreateSessionPayload,
  UpdateSessionPayload
} from "@/lib/api/trainer";
import type { WorkoutLogDto, ExerciseDto } from "@/lib/types/trainer";

export interface EnrichedSession extends WorkoutLogDto {
  _name: string;
  _category: string[];
}

export function useClientSessions(clientId: string) {
  const [sessions, setSessions] = useState<EnrichedSession[]>([]);
  const [exercises, setExercises] = useState<ExerciseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [sessionsData, exercisesData] = await Promise.all([
        fetchClientSessions(clientId),
        fetchAllExercises(),
      ]);
      setSessions(sessionsData as EnrichedSession[]);
      setExercises(exercisesData);
    } catch (err) {
      console.error("Failed to fetch sessions or exercises:", err);
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    if (clientId) fetchAll();
  }, [clientId, fetchAll]);

  const addSession = async (payload: CreateSessionPayload) => {
    await createClientSession(clientId, payload);
    await fetchAll();
  };

  const editSession = async (sessionId: string | number, payload: UpdateSessionPayload) => {
    await updateClientSession(clientId, sessionId, payload);
    await fetchAll();
  };

  const removeSession = async (sessionId: string | number) => {
    await deleteClientSession(clientId, sessionId);
    await fetchAll();
  };

  return {
    sessions,
    exercises,
    loading,
    error,
    refetch: fetchAll,
    addSession,
    editSession,
    removeSession,
  };
}

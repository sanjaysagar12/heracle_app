"use client";

import { useState, useEffect, useCallback } from "react";
import { 
  fetchClientSplit, 
  updateClientSplit, 
  fetchClientSessions 
} from "@/lib/api/trainer";
import type { 
  SplitDayAssignmentDto, 
  WorkoutLogDto 
} from "@/lib/types/trainer";

export function useWorkoutSplit(clientId: string) {
  const [activeSplit, setActiveSplit] = useState<SplitDayAssignmentDto[]>([]);
  const [sessions, setSessions] = useState<WorkoutLogDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [splitRes, sessionsRes] = await Promise.all([
        fetchClientSplit(clientId).catch(() => ({ splitData: [] })), // Handle 404/Empty
        fetchClientSessions(clientId)
      ]);
      
      setActiveSplit(Array.isArray(splitRes.splitData) ? splitRes.splitData : []);
      setSessions(sessionsRes);
    } catch (err) {
      console.error("Failed to fetch split or sessions:", err);
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    if (clientId) fetchAll();
  }, [clientId, fetchAll]);

  const saveSplit = async (newSplitData: SplitDayAssignmentDto[]) => {
    try {
      setSaving(true);
      setError(null);
      await updateClientSplit(clientId, newSplitData);
      await fetchAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update split");
      throw err;
    } finally {
      setSaving(false);
    }
  };

  return {
    activeSplit,
    sessions,
    loading,
    saving,
    error,
    refetch: fetchAll,
    saveSplit
  };
}

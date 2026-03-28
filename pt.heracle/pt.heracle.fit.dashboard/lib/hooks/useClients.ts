/**
 * Data Layer — useClients hook
 * Manages fetch lifecycle (loading/error/data) and exposes mutations.
 * Consumes the API layer; is consumed by the presentation layer.
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import {
  fetchTrainerClients,
  addTrainerClient,
  removeTrainerClient,
} from "@/lib/api/trainer";
import type { ClientDto } from "@/lib/types/trainer";

export interface UseClientsResult {
  clients: ClientDto[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  addClient: (email: string) => Promise<ClientDto>;
  removeClient: (clientId: string) => Promise<void>;
}

export function useClients(): UseClientsResult {
  const [clients, setClients] = useState<ClientDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClients = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchTrainerClients();
      setClients(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load clients.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const addClient = useCallback(async (email: string): Promise<ClientDto> => {
    const newClient = await addTrainerClient(email);
    setClients((prev) => [...prev, newClient]);
    return newClient;
  }, []);

  const removeClient = useCallback(async (clientId: string): Promise<void> => {
    await removeTrainerClient(clientId);
    setClients((prev) => prev.filter((c) => c.id !== clientId));
  }, []);

  return { clients, loading, error, refetch: fetchClients, addClient, removeClient };
}

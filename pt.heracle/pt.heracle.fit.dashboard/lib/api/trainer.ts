/**
 * API Layer — Trainer (extended)
 * Pure functions that communicate with the backend.
 * No state, no UI, no hooks — only fetch calls.
 */

import { apiFetch } from "@/lib/api";
import type {
  ClientDto,
  DetailedClientDto,
  WorkoutLogDto,
  ExerciseDto,
  MealLogDto,
  DailyNutritionalStatusDto,
  SplitDayAssignmentDto,
  SplitResponseDto,
} from "@/lib/types/trainer";

export interface CreateSessionPayload {
  name: string;
  category: string[];
  sessionData: any; // JSON array of exercise targets
}

export interface UpdateSessionPayload {
  name?: string;
  category?: string[];
  sessionData?: any;
}

export interface SessionResponseDto {
  id: number;
  name: string;
  category: string[];
  sessionData: any;
  exerciseImageBaseUrl: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Client list ──────────────────────────────────────────────────────────────
export async function fetchTrainerClients(): Promise<ClientDto[]> {
  return apiFetch<ClientDto[]>("/trainer/clients");
}

// ─── Client detail ────────────────────────────────────────────────────────────
export async function fetchClientDetails(clientId: string): Promise<DetailedClientDto> {
  return apiFetch<DetailedClientDto>(`/trainer/client/${clientId}`);
}

// ─── Add / remove client ──────────────────────────────────────────────────────
export async function addTrainerClient(email: string): Promise<ClientDto> {
  return apiFetch<ClientDto>("/trainer/clients/add", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function removeTrainerClient(clientId: string): Promise<void> {
  return apiFetch<void>(`/trainer/clients/remove/${clientId}`, {
    method: "DELETE",
  });
}

// ─── Client workout history (logs) GET /workout/trainer/logs/:clientId ────────
export async function fetchClientWorkoutLogs(clientId: string): Promise<WorkoutLogDto[]> {
  return apiFetch<WorkoutLogDto[]>(`/workout/trainer/logs/${clientId}`);
}

// ─── Client workout plans (sessions) GET /workout/trainer/sessions/:clientId ──
// Returns SessionResponseDto[] — the session templates/plans assigned to the client.
export async function fetchClientSessions(clientId: string): Promise<WorkoutLogDto[]> {
  const sessions = await apiFetch<SessionResponseDto[]>(`/workout/trainer/sessions/${clientId}`);
  // Normalise SessionResponseDto → WorkoutLogDto shape for the UI
  return sessions.map((s) => ({
    id: s.id,
    userId: "",
    sessionId: s.id,
    logData: Array.isArray(s.sessionData) ? (s.sessionData as Array<Record<string, unknown>>) : [],
    notes: s.name,
    exerciseImageBaseUrl: s.exerciseImageBaseUrl,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    ptReview: null,
    // Keep original fields for display
    _name: s.name,
    _category: s.category,
  } as WorkoutLogDto & { _name: string; _category: string[] }));
}

export async function createClientSession(clientId: string, payload: CreateSessionPayload): Promise<SessionResponseDto> {
  return apiFetch<SessionResponseDto>(`/workout/trainer/session/${clientId}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateClientSession(
  clientId: string,
  sessionId: string | number,
  payload: UpdateSessionPayload
): Promise<SessionResponseDto> {
  return apiFetch<SessionResponseDto>(`/workout/trainer/session/${clientId}/${sessionId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteClientSession(clientId: string, sessionId: string | number): Promise<void> {
  return apiFetch<void>(`/workout/trainer/session/${clientId}/${sessionId}`, {
    method: "DELETE",
  });
}

// ─── All exercises  GET /workout/exercises ────────────────────────────────────
export async function fetchAllExercises(): Promise<ExerciseDto[]> {
  return apiFetch<ExerciseDto[]>("/workout/exercises");
}

// ─── Client diet log  GET /diet/trainer/meals/:clientId ──────────────────────
export async function fetchClientMeals(clientId: string, date?: string): Promise<MealLogDto[]> {
  const qs = date ? `?date=${date}` : "";
  return apiFetch<MealLogDto[]>(`/diet/trainer/meals/${clientId}${qs}`);
}

// ─── Client nutritional status  GET /diet/trainer/status/:clientId ───────────
export async function fetchClientNutritionalStatus(
  clientId: string,
  date?: string,
): Promise<DailyNutritionalStatusDto> {
  const qs = date ? `?date=${date}` : "";
  return apiFetch<DailyNutritionalStatusDto>(`/diet/trainer/status/${clientId}${qs}`);
}

// ─── PATCH /user/trainer/body-metrics/:clientId  (Trainer Only) ──────────────
export interface SaveBodyMetricsPayload {
  age?: number;
  gender?: "male" | "female" | "other" | "prefer_not_to_say";
  heightCm?: number;
  weightKg?: number;
  bodyType?: "ectomorph" | "mesomorph" | "endomorph";
  goal?: "weight_loss" | "muscle_gain" | "endurance" | "flexibility" | "general_fitness";
  goalWeightKg?: number;
}

export async function patchClientBodyMetrics(
  clientId: string,
  payload: SaveBodyMetricsPayload,
): Promise<DetailedClientDto> {
  return apiFetch<DetailedClientDto>(`/user/trainer/body-metrics/${clientId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// ─── PATCH /diet/trainer/targets/:clientId  (Trainer Only) ───────────────────
export interface SaveTargetsPayload {
  targetCalories?: number;
  targetProtein?: number;
  targetCarbs?: number;
  targetFat?: number;
  targetFiber?: number;
}

export async function patchClientNutritionTargets(
  clientId: string,
  payload: SaveTargetsPayload,
): Promise<void> {
  return apiFetch<void>(`/diet/trainer/targets/${clientId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// ─── PATCH /workout/trainer/log-review/:logId  (Trainer Only) ──────────────
export async function patchWorkoutLogReview(
  logId: string | number,
  review: string,
): Promise<void> {
  return apiFetch<void>(`/workout/trainer/log-review/${logId}`, {
    method: "PATCH",
    body: JSON.stringify({ review }),
  });
}

// ─── Workout Split (Trainer Only) ──────────────────────────────────────────────
export async function fetchClientSplit(clientId: string): Promise<SplitResponseDto> {
  return apiFetch<SplitResponseDto>(`/split/trainer/${clientId}`);
}

export async function updateClientSplit(
  clientId: string,
  splitData: SplitDayAssignmentDto[]
): Promise<SplitResponseDto> {
  return apiFetch<SplitResponseDto>(`/split/trainer/${clientId}`, {
    method: "PUT",
    body: JSON.stringify({ splitData }),
  });
}

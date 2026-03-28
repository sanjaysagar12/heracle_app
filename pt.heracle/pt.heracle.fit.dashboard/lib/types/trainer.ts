// ─── Types mirroring backend OpenAPI spec ────────────────────────────────────

export type ClientStatus = "Excellent" | "On Track" | "At Risk";

/** GET /trainer/clients → ClientResponseDto */
export interface ClientDto {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  assignedAt: string;
  goal?: string | null;
  /** Nutritional progress today: 0.0 → 1.0 */
  progress: number;
}

/** GET /trainer/client/:clientId → DetailedClientResponseDto */
export interface DetailedClientDto extends ClientDto {
  age?: number | null;
  gender?: string | null;
  heightCm?: number | null;
  weightKg?: number | null;
  bodyType?: string | null;
  fitnessLevel?: string | null;
  bmi?: number | null;
  targetCalories?: number | null;
  targetProtein?: number | null;
  targetCarbs?: number | null;
  targetFat?: number | null;
  targetFiber?: number | null;
  injuries?: string | null;
  dietaryPreference?: string | null;
  workoutFrequencyPerWeek?: number | null;
  preferredWorkoutType?: string | null;
}

/** GET /workout/exercises → ExerciseListResponseDto[] */
export interface ExerciseDto {
  id: number;
  name: string;
  secondaryInfo: string;
  exerciseType: string;
  image: string;
}

/** GET /workout/trainer/sessions/:clientId → WorkoutLogResponseDto[] */
export interface WorkoutLogDto {
  id: number;
  userId: string;
  sessionId?: number | null;
  /** JSON array: [{ "exercise id": 1, set1: { Rep, Kg }, note }] */
  logData: Array<Record<string, unknown>>;
  notes?: string | null;
  exerciseImageBaseUrl: string;
  createdAt: string;
  updatedAt: string;
  ptReview?: string | null;
}

/** GET /diet/trainer/meals/:clientId → LogMealResponseDto[] */
export interface FoodItemDto {
  name: string;
  purpose: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface MealLogDto {
  id: string;
  userId: string;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  date: string;
  time: string;
  data: FoodItemDto[];
  createdAt: string;
}

/** GET /diet/trainer/status/:clientId → DailyNutritionalStatusDto */
export interface NutrientsDto {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface DailyNutritionalStatusDto {
  targets: NutrientsDto;
  consumed: NutrientsDto;
}

// ─── Workout Split ─────────────────────────────────────────────────────────────
export interface SplitDayAssignmentDto {
  day: string;
  sessionId: number;
}

export interface SplitResponseDto {
  id: string;
  trainerId: string;
  userId: string;
  splitData: SplitDayAssignmentDto[];
  createdAt: string;
  updatedAt: string;
}

export interface UpdateSplitDto {
  splitData: SplitDayAssignmentDto[];
}

// ─── Pure helper functions ─────────────────────────────────────────────────────

/** Derive a display status from the API's numeric progress field */
export function deriveStatus(progress: number): ClientStatus {
  if (progress >= 0.85) return "Excellent";
  if (progress >= 0.5)  return "On Track";
  return "At Risk";
}

/** Format snake_case goal string to Title Case */
export function formatGoal(goal?: string | null): string {
  if (!goal) return "—";
  return goal
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/** Get initials from a full name */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}

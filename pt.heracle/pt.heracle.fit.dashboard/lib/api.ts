// ─── Backend base URL ─────────────────────────────────────────────────────────
// Hardcoded for now — swap for process.env.NEXT_PUBLIC_API_URL when ready
const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

// ─── Token storage keys ────────────────────────────────────────────────────────
const TOKEN_KEY = "heracle_jwt";
const USER_KEY  = "heracle_user";

// ─── Types from backend OpenAPI spec ─────────────────────────────────────────
export interface BackendUser {
  id: string;
  username: string;
  name: string;
  bio?: string | null;
  avatarUrl?: string | null;
  email: string;
  role: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AuthResponse {
  token: string;
  user: BackendUser;
}

// ─── Token helpers ─────────────────────────────────────────────────────────────
export function saveToken(token: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function getToken(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem(TOKEN_KEY);
  }
  return null;
}

export function saveUser(user: BackendUser) {
  if (typeof window !== "undefined") {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function getSavedUser(): BackendUser | null {
  if (typeof window !== "undefined") {
    const raw = localStorage.getItem(USER_KEY);
    if (raw) {
      try { return JSON.parse(raw) as BackendUser; } catch { return null; }
    }
  }
  return null;
}

export function clearAuth() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

// ─── Custom error class ───────────────────────────────────────────────────────
export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized — please sign in again.");
    this.name = "UnauthorizedError";
  }
}

// ─── Core fetch wrapper ───────────────────────────────────────────────────────
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> ?? {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  // ── 401 Unauthorized: token expired or invalid ───────────────────────────
  if (res.status === 401) {
    clearAuth();
    if (typeof window !== "undefined") {
      console.warn("⚠️ Session expired or invalid. Redirecting to /login…");
      window.location.href = "/login";
    }
    throw new UnauthorizedError();
  }

  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      message = body?.message ?? body?.error ?? message;
    } catch { /* ignore */ }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

// ─── Auth endpoint ─────────────────────────────────────────────────────────────
/**
 * Send the Firebase Google ID token to the backend.
 * The backend verifies it and returns a Heracle JWT + user object.
 * POST /auth/google/token  →  { token, user }
 */
export async function exchangeIdTokenForJwt(idToken: string): Promise<AuthResponse> {
  const data = await apiFetch<AuthResponse>("/auth/google/token", {
    method: "POST",
    body: JSON.stringify({ idToken }),
  });

  // Persist both pieces
  saveToken(data.token);
  saveUser(data.user);

  console.log("=== Heracle PT — Backend Auth ===");
  console.log("JWT Token:   ", data.token);
  console.log("User ID:     ", data.user.id);
  console.log("Name:        ", data.user.name);
  console.log("Email:       ", data.user.email);
  console.log("Role:        ", data.user.role);
  console.log("Full user:   ", data.user);

  return data;
}

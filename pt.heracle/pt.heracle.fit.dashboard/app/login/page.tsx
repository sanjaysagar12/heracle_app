"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithGoogle } from "@/lib/firebase";
import { exchangeIdTokenForJwt } from "@/lib/api";
import { Dumbbell, Zap, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";

// ─── Google Icon (SVG inline, no extra dep) ───────────────────────────────────
function GoogleIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

// ─── Floating background blobs ─────────────────────────────────────────────────
function Blobs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute -top-32 -right-32 w-[480px] h-[480px] bg-lime-400/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-20 -left-20 w-[360px] h-[360px] bg-lime-400/6 rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/3 w-[240px] h-[240px] bg-zinc-900/4 rounded-full blur-2xl" />
    </div>
  );
}

// ─── Step label shown during loading ─────────────────────────────────────────
type Step = "google" | "token" | "backend" | "done";

function stepLabel(step: Step): string {
  switch (step) {
    case "google":  return "Opening Google sign-in…";
    case "token":   return "Verifying with Google…";
    case "backend": return "Authenticating with Heracle…";
    case "done":    return "Redirecting to dashboard…";
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<Step>("google");
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError(null);

      // Step 1 — Firebase Google popup
      setStep("google");
      const idToken = await signInWithGoogle();

      // Step 2 — Got ID token from Firebase
      setStep("token");
      console.log("ID token received. Sending to backend…");

      // Step 3 — Exchange with backend for JWT
      setStep("backend");
      const { token, user } = await exchangeIdTokenForJwt(idToken);

      // Success
      setStep("done");
      console.log("✅ Auth complete. JWT stored. Navigating to dashboard…");

      // Small delay so user sees "Redirecting" state
      await new Promise((r) => setTimeout(r, 500));
      router.push("/");
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Sign-in failed. Please try again.";
      console.error("Auth error:", err);
      setError(errMsg);
    } finally {
      setLoading(false);
      setStep("google");
    }
  };


  return (
    <div className="relative min-h-screen bg-[#f2f2f0] font-sans flex">
      <Blobs />

      {/* ── Left Panel (branding) ── */}
      <div className="hidden lg:flex flex-col justify-between w-[480px] shrink-0 bg-zinc-900 px-12 py-12 relative overflow-hidden">
        {/* Accent glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-lime-400/8 rounded-full -mr-32 -mt-32 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-lime-400/5 rounded-full -ml-24 -mb-24 blur-2xl" />

        {/* Logo */}
        <div className="flex items-center gap-3 z-10">
          <div className="w-10 h-10 rounded-2xl bg-lime-400 flex items-center justify-center">
            <Dumbbell size={18} className="text-zinc-900" />
          </div>
          <div>
            <p className="text-white font-black text-lg leading-none">Heracle</p>
            <p className="text-zinc-500 text-[10px] font-semibold uppercase tracking-widest">PT Platform</p>
          </div>
        </div>

        {/* Hero copy */}
        <div className="z-10 space-y-6">
          <div className="inline-flex items-center gap-2 bg-lime-400/10 border border-lime-400/20 text-lime-400 text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest">
            <Zap size={10} /> Trainer Dashboard
          </div>
          <h1 className="text-4xl font-black text-white leading-tight tracking-tight">
            Train smarter.<br />
            <span className="text-lime-400">Track better.</span>
          </h1>
          <p className="text-zinc-400 text-sm leading-relaxed max-w-xs">
            Manage your clients' splits, sessions, nutrition, and progress — all in one powerful dashboard.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2 pt-2">
            {["Split scheduling", "Session editing", "Workout logs", "Nutrition tracking", "Progress charts"].map((f) => (
              <span key={f} className="text-[10px] font-semibold text-zinc-400 bg-zinc-800 border border-zinc-700 px-2.5 py-1 rounded-full">
                {f}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom attribution */}
        <p className="text-[10px] text-zinc-600 z-10">© 2026 Heracle PT · Built for elite trainers</p>
      </div>

      {/* ── Right Panel (login form) ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 relative z-10">
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-zinc-900 flex items-center justify-center">
              <Dumbbell size={16} className="text-lime-400" />
            </div>
            <div>
              <p className="text-zinc-900 font-black text-base leading-none">Heracle PT</p>
              <p className="text-zinc-400 text-[9px] font-semibold uppercase tracking-widest">Trainer Platform</p>
            </div>
          </div>

          {/* Card */}
          <div className="bg-white rounded-3xl border border-zinc-100 shadow-xl shadow-zinc-900/5 p-8 space-y-7">
            {/* Heading */}
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-zinc-900">Welcome back</h2>
              <p className="text-sm text-zinc-400">Sign in to your trainer account to continue</p>
            </div>

            {/* Error banner */}
            {error && (
              <div className="flex items-start gap-3 bg-rose-50 border border-rose-100 rounded-2xl px-4 py-3">
                <AlertCircle size={15} className="text-rose-500 shrink-0 mt-0.5" />
                <p className="text-xs text-rose-600 leading-relaxed">{error}</p>
              </div>
            )}

            {/* Google sign-in button */}
            <button
              id="btn-google-signin"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className={`
                group relative w-full flex items-center justify-center gap-3
                px-6 py-4 rounded-2xl border transition-all duration-200 font-semibold text-sm
                ${loading
                  ? "bg-zinc-50 border-zinc-100 text-zinc-500 cursor-not-allowed"
                  : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-900 hover:bg-zinc-900 hover:text-white shadow-sm hover:shadow-lg hover:shadow-zinc-900/10 active:scale-[0.98]"
                }
              `}
            >
              {loading ? (
                <>
                  {step === "done" ? (
                    <CheckCircle2 size={16} className="text-lime-500 shrink-0" />
                  ) : (
                    <svg className="animate-spin w-4 h-4 text-zinc-400 shrink-0" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  )}
                  <span className={step === "done" ? "text-lime-600" : "text-zinc-500"}>
                    {stepLabel(step)}
                  </span>
                </>
              ) : (
                <>
                  <span className="transition-transform group-hover:scale-90">
                    <GoogleIcon size={18} />
                  </span>
                  <span>Continue with Google</span>
                  <ArrowRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-lime-400" />
                </>
              )}
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-zinc-100" />
              <span className="text-[10px] text-zinc-300 font-medium">SECURE AUTH</span>
              <div className="flex-1 h-px bg-zinc-100" />
            </div>

            {/* Trust indicators */}
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { label: "Google OAuth", sub: "2.0 secured" },
                { label: "Encrypted", sub: "end-to-end" },
                { label: "Heracle PT", sub: "trainers only" },
              ].map((t) => (
                <div key={t.label} className="bg-zinc-50 rounded-xl py-3 px-2">
                  <p className="text-[10px] font-black text-zinc-700">{t.label}</p>
                  <p className="text-[9px] text-zinc-400 mt-0.5">{t.sub}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-center text-[10px] text-zinc-400 mt-6">
            By signing in you agree to our Terms of Use &amp; Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}

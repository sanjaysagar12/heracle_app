"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { isAuthenticated } from "@/lib/api";
import { Dumbbell } from "lucide-react";

// Pages that don't require authentication
const PUBLIC_PATHS = ["/login"];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

// ─── Full-screen loading skeleton shown while checking auth ───────────────────
function AuthCheckingScreen() {
  return (
    <div className="min-h-screen bg-[#f2f2f0] flex items-center justify-center">
      <div className="flex flex-col items-center gap-5">
        {/* Animated logo */}
        <div className="relative">
          <div className="w-16 h-16 rounded-3xl bg-zinc-900 flex items-center justify-center shadow-xl">
            <Dumbbell size={26} className="text-lime-400" />
          </div>
          {/* Pulse ring */}
          <div className="absolute inset-0 rounded-3xl border-2 border-lime-400/40 animate-ping" />
        </div>
        <div className="text-center space-y-1">
          <p className="text-sm font-black text-zinc-900">Heracle PT</p>
          <p className="text-[11px] text-zinc-400">Checking session…</p>
        </div>
      </div>
    </div>
  );
}

// ─── AuthGuard ────────────────────────────────────────────────────────────────
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    // Skip check for public pages
    if (isPublicPath(pathname)) {
      setChecked(true);
      return;
    }

    const authed = isAuthenticated();

    if (!authed) {
      console.warn("AuthGuard: No JWT found — redirecting to /login");
      router.replace("/login");
      // Don't set checked=true so we keep showing the loading screen during redirect
    } else {
      setChecked(true);
    }
  }, [pathname, router]);

  // Public pages always render immediately
  if (isPublicPath(pathname)) {
    return <>{children}</>;
  }

  // Protected pages: show loading until auth is confirmed
  if (!checked) {
    return <AuthCheckingScreen />;
  }

  return <>{children}</>;
}

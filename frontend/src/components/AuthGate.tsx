"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { checkSession } from "@/lib/api";
import { Navbar } from "@/components/Navbar";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (pathname === "/login") {
      setChecking(false);
      return;
    }

    let active = true;
    setChecking(true);
    checkSession()
      .then((valid) => {
        if (!active) return;
        if (!valid) {
          router.replace("/login");
          return;
        }
        setAuthenticated(true);
        setChecking(false);
      })
      .catch(() => {
        if (active) {
          setAuthenticated(false);
          router.replace("/login");
        }
      });

    return () => {
      active = false;
    };
  }, [pathname, router]);

  if (pathname === "/login") return <>{children}</>;
  if (checking || !authenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-sm text-slate-500 dark:text-slate-400">
        <div className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-600 rounded-full animate-spin" />
        <span>Checking your session...</span>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        {children}
      </main>
    </>
  );
}

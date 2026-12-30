"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authApi } from "@/api/auth";
import type { User } from "@/api/types";
import { LayoutDashboard, CreditCard, ShieldCheck, LogOut } from "lucide-react";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User>();

  useEffect(() => {
    let cancelled = false;

    authApi.me().then(
      (u) => {
        if (!cancelled) setUser(u);
      },
      () => {
        if (!cancelled) router.replace("/login");
      },
    );

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f2f9f9]">
        <div className="flex items-center gap-3 text-[#009286]">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#009286]/30 border-t-[#009286]" />
          <span className="text-sm font-semibold">Loading FlowPilot…</span>
        </div>
      </div>
    );
  }

  const isAdmin = user.role === "admin";

  const nav = isAdmin
    ? [{ href: "/admin", label: "Admin Panel", icon: ShieldCheck }]
    : [
        { href: "/dashboard", label: "Websites", icon: LayoutDashboard },
        { href: "/billing", label: "Billing", icon: CreditCard },
      ];

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname.startsWith("/dashboard") || pathname.startsWith("/websites")
      : pathname.startsWith(href);

  const logout = () => {
    authApi.logout().finally(() => router.replace("/login"));
  };

  return (
    <div className="flex min-h-screen bg-[#f2f9f9]">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col bg-[#009286] p-6 text-white md:flex">
        <Link href={isAdmin ? "/admin" : "/dashboard"} className="mb-10 block">
          <h1 className="text-2xl font-bold tracking-tight">FlowPilot</h1>
          <p className="mt-1 text-xs text-white/60">
            {isAdmin ? "Administration" : "Website intelligence"}
          </p>
        </Link>

        <nav className="flex-1 space-y-2">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                isActive(href)
                  ? "bg-white text-[#009286] shadow-sm"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={19} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-white/15 pt-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-sm font-bold">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-white/60">{user.email}</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={19} />
            Log out
          </button>
        </div>
      </aside>

      <div className="min-h-screen min-w-0 flex-1 pb-24 md:ml-64 md:pb-0">
        <header className="sticky top-0 z-20 flex items-center justify-between bg-[#009286] px-5 py-4 text-white md:hidden">
          <div>
            <h1 className="text-lg font-bold">FlowPilot</h1>
            <p className="text-xs text-white/60">{user.email}</p>
          </div>

          <button
            onClick={logout}
            aria-label="Log out"
            className="rounded-xl p-2 transition hover:bg-white/10"
          >
            <LogOut size={20} />
          </button>
        </header>

        <main className="mx-auto max-w-6xl space-y-6 px-5 py-8 sm:px-8">
          {children}
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#009286]/10 bg-white px-4 pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className="mx-auto flex max-w-md items-center justify-around">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex flex-1 flex-col items-center gap-1 py-3 text-xs font-semibold transition ${
                isActive(href) ? "text-[#009286]" : "text-slate-400"
              }`}
            >
              <Icon size={21} />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

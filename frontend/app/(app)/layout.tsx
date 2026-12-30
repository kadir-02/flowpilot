import { Suspense } from "react";
import AppShell from "./app-shell";

function AppLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f2f9f9]">
      <div className="flex items-center gap-3 text-[#009286]">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#009286]/30 border-t-[#009286]" />
        <span className="text-sm font-semibold">Loading FlowPilot…</span>
      </div>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AppLoading />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}

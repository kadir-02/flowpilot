"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/api/auth";
import type { User } from "@/api/types";

export default function RoleGuard({
  children,
  allowedRole,
}: {
  children: React.ReactNode;
  allowedRole: "admin" | "user";
}) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;

    authApi.me().then(
      (user: User) => {
        if (!active) return;

        if (user.role !== allowedRole) {
          router.replace(user.role === "admin" ? "/admin" : "/dashboard");
          return;
        }

        setAllowed(true);
      },
      () => router.replace("/login"),
    );

    return () => {
      active = false;
    };
  }, [allowedRole, router]);

  if (!allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f2f9f9] text-[#009286]">
        Checking permissions...
      </div>
    );
  }

  return <>{children}</>;
}

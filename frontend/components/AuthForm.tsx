"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Montagu_Slab } from "next/font/google";
import { authApi } from "@/api/auth";
import { Alert, Button, Field, useAction } from "./ui";

const montagu = Montagu_Slab({
  subsets: ["latin"],
  weight: ["400"],
});

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const { busy, error, run } = useAction();

  const isNew = mode === "register";
  const title = isNew ? "Create account" : "Welcome Back!";

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const v = Object.fromEntries(new FormData(e.currentTarget)) as {
      name: string;
      email: string;
      password: string;
    };

    run(async () => {
      await (isNew ? authApi.register(v) : authApi.login(v));
      router.replace("/dashboard");
    });
  };

  return (
    <main className="min-h-screen w-full bg-[#009286]/[0.12] flex flex-col items-center justify-center px-5 py-10">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-6 lg:grid-cols-2">
        <div className="relative hidden h-[520px] overflow-hidden rounded-3xl lg:block">
          <div className="flex items-center justify-center">
            <h1 className="text-(--primaryDarkGreen) font-bold text-2xl z-10 ">FlowPilot</h1>
          </div>
          <Image
            src="/login2.png"
            alt="Login decoration"
            fill
            priority
            className="object-contain"
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[500px] rounded-3xl bg-white p-6 shadow-xl shadow-[#009286]/10 sm:p-10 lg:col-span-1">
          <div className="mb-8 text-center">
            <h1
              className={`${montagu.className} text-3xl font-bold text-[#009286] sm:text-4xl`}
            >
              {title}
            </h1>

            <p className="mt-3 text-sm text-gray-500">
              {isNew
                ? "Create your account and get started today."
                : "Please enter your details to continue."}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-5">
            {isNew && <Field label="Full Name" name="name" type="text" />}

            <Field label="Email Address" name="email" type="email" />

            <Field
              label="Password"
              name="password"
              type="password"
              minLength={isNew ? 8 : undefined}
            />

            {!isNew && (
              <div className="flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-[#009286] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
            )}

            <Alert>{error}</Alert>

            <Button
              disabled={busy}
              className="!w-full !rounded-xl !bg-[#009286] !py-3 !text-white hover:!bg-[#007d73] transition-all"
            >
              {busy ? "Please wait..." : isNew ? "Create Account" : "Log In"}
            </Button>
          </form>

          <div className="mt-7 text-center text-sm text-gray-500">
            {isNew ? "Already have an account?" : "Don't have an account?"}{" "}
            <Link
              href={isNew ? "/login" : "/register"}
              className="font-semibold text-[#009286] hover:underline"
            >
              {isNew ? "Log In" : "Create Account"}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

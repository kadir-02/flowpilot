
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Montagu_Slab } from "next/font/google";
import { authApi } from "@/api/auth";
import { Alert, Button, Field, useAction } from "@/components/ui";

const montagu = Montagu_Slab({
  subsets: ["latin"],
  weight: ["400"],
});

export default function ForgotPassword() {
  const router = useRouter();
  const { busy, error, run } = useAction();

  const [step, setStep] = useState(0);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [value, setValue] = useState("");

  const labels = ["Email Address", "Verification Code", "New Password"];

  const descriptions = [
    "Enter your registered email address to receive a verification code.",
    "Enter the verification code sent to your email address.",
    "Create a new secure password for your account.",
  ];

  const buttonLabels = ["Send Code", "Verify Code", "Reset Password"];

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    run(async () => {
      if (step === 0) {
        await authApi.forgot(value);
        setEmail(value);
      } else if (step === 1) {
        const response = await authApi.verifyOtp(email, value);
        setToken(response.resetToken);
      } else {
        await authApi.reset({
          email,
          resetToken: token,
          newPassword: value,
        });

        return router.replace("/login");
      }

      setValue("");
      setStep(step + 1);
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
            alt="FlowPilot Password Reset Illustration"
            fill
            priority
            className="object-contain"
          />
        </div>

        {/* Forgot Password Card */}
        <div className="relative z-10 mx-auto w-full max-w-[500px] rounded-3xl bg-white p-6 shadow-xl shadow-[#009286]/10 sm:p-10">

          {/* Heading */}
          <div className="mb-8 text-center">

            <h1
              className={`${montagu.className} text-3xl font-bold text-[#009286] sm:text-4xl`}
            >
              Reset Password
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              {descriptions[step]}
            </p>

          </div>

          {/* Progress Steps */}
          <div className="mb-8 flex items-center justify-center gap-3">

            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                  step >= item
                    ? "bg-[#009286]"
                    : "bg-gray-200"
                }`}
              />
            ))}

          </div>

          {/* Form */}
          <form onSubmit={submit} className="space-y-5">

            <Field
              key={step}
              label={labels[step]}
              type={["email", "text", "password"][step]}
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />

            <Alert>{error}</Alert>

            <Button
              disabled={busy}
              className="!w-full !rounded-xl !bg-[#009286] !py-3 !text-white hover:!bg-[#007d73] transition-all"
            >
              {busy ? "Please wait..." : buttonLabels[step]}
            </Button>

          </form>

          {/* Back to Login */}
          <div className="mt-7 text-center">

            <Link
              href="/login"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#009286] hover:underline"
            >
              Back to Login
            </Link>

          </div>

        </div>

      </div>
    </main>
  );
}

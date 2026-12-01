"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ChevronLeft, Lock } from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { useBookLoop } from "@/lib/store";

const resetSchema = z
  .object({
    password: z.string().min(8, "Minimum 8 characters"),
    confirmPassword: z.string().min(8, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { resetPassword, showToast } = useBookLoop();
  const [busy, setBusy] = useState(false);

  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";
  const linkIsValid = token.length > 0 && email.length > 0;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (values: z.infer<typeof resetSchema>) => {
    setBusy(true);

    try {
      const ok = await resetPassword({
        token,
        email,
        password: values.password,
        passwordConfirmation: values.confirmPassword,
      });

      if (ok) {
        showToast("Password updated! You can now sign in.");
        router.push("/auth");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <MobileShell bgClass="bg-white">
      <div className="flex-1 flex flex-col px-6 pt-safe pb-8">
        <div className="pt-3 pb-4">
          <button
            type="button"
            onClick={() => router.push("/auth")}
            aria-label="Back"
            className="w-9 h-9 rounded-full bg-[#FAF9FF] border border-[#E9E5F1] flex items-center justify-center text-[#17152B]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        <h1 className="text-2xl font-extrabold text-[#17152B]">
          Reset Password
        </h1>

        {linkIsValid ? (
          <>
            <p className="mt-1.5 text-xs text-[#77758A]">
              Choose a new strong password for{" "}
              <span className="font-semibold text-[#17152B]">{email}</span>.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 flex flex-col">
              <div className="mt-6 space-y-3.5">
                <div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#77758A] absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      placeholder="New Password"
                      autoComplete="new-password"
                      {...register("password")}
                      className="w-full rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] pl-11 pr-4 py-3.5 text-sm text-[#17152B] focus:outline-none focus:border-[#6025C7]"
                    />
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-[11px] text-[#D94848] pl-1">
                      {errors.password.message}
                    </p>
                  )}
                </div>
                <div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#77758A] absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      placeholder="Confirm New Password"
                      autoComplete="new-password"
                      {...register("confirmPassword")}
                      className="w-full rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] pl-11 pr-4 py-3.5 text-sm text-[#17152B] focus:outline-none focus:border-[#6025C7]"
                    />
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1 text-[11px] text-[#D94848] pl-1">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="mt-6 w-full rounded-full bg-[#6025C7] py-3.5 text-sm font-bold text-white disabled:opacity-60"
              >
                {busy ? "Updating..." : "Update Password"}
              </button>
            </form>
          </>
        ) : (
          <>
            <p className="mt-1.5 text-xs text-[#77758A] leading-relaxed">
              This reset link is incomplete or has expired. Request a fresh one
              from the sign-in screen.
            </p>
            <button
              type="button"
              onClick={() => router.push("/auth")}
              className="mt-6 w-full rounded-full bg-[#6025C7] py-3.5 text-sm font-bold text-white"
            >
              Back to Sign In
            </button>
          </>
        )}
      </div>
    </MobileShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  );
}

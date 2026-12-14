"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ChevronLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { DEMO_DATA_ENABLED } from "@/lib/api";
import { useBookLoop } from "@/lib/store";

type AuthView =
  | "login"
  | "signup"
  | "forgot"
  | "verify-email"
  | "verify-phone";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  remember: z.boolean().optional(),
});

const signupSchema = z.object({
  fullName: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().min(10, "Enter a valid Nigerian phone number"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const forgotSchema = z.object({
  email: z.string().email("Enter your registered email address"),
});

export default function AuthPage() {
  const router = useRouter();
  const {
    setAuthenticated,
    signIn,
    signUp,
    updateUserProfile,
    verifyEmailCode,
    resendVerificationEmail,
    requestPasswordReset,
    showToast,
  } = useBookLoop();

  const [view, setView] = useState<AuthView>("login");
  const [showPass, setShowPass] = useState(false);
  const [otpCode, setOtpCode] = useState(["", "", "", ""]);
  const [phoneOtp, setPhoneOtp] = useState(["", "", "", ""]);
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: DEMO_DATA_ENABLED
        ? (process.env.NEXT_PUBLIC_DEMO_EMAIL ?? "")
        : "",
      password: DEMO_DATA_ENABLED
        ? (process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? "")
        : "",
      remember: true,
    },
  });

  const signupForm = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "+234 ",
      password: "",
    },
  });

  const forgotForm = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
    defaultValues: {
      email: DEMO_DATA_ENABLED
        ? (process.env.NEXT_PUBLIC_DEMO_EMAIL ?? "")
        : "",
    },
  });

  const onLoginSubmit = async (values: z.infer<typeof loginSchema>) => {
    const success = await signIn(values.email, values.password);

    if (success) {
      router.push("/home");
    }
  };

  const onSignupSubmit = async (values: z.infer<typeof signupSchema>) => {
    const success = await signUp({
      name: values.fullName,
      email: values.email,
      phone: values.phone,
      password: values.password,
      passwordConfirmation: values.password,
    });

    if (!success) return;

    showToast("Account created! Verify your email.");
    setView("verify-email");
  };

  const onForgotSubmit = async (values: z.infer<typeof forgotSchema>) => {
    setBusy(true);

    try {
      const sent = await requestPasswordReset(values.email);

      if (sent) {
        showToast("Reset link sent. Check your email.", "info");
        setView("login");
      }
    } finally {
      setBusy(false);
    }
  };

  const onVerifyEmail = async () => {
    const code = otpCode.join("");

    if (code.length !== 4) {
      showToast("Enter the 4-digit code from your email", "error");
      return;
    }

    setBusy(true);

    try {
      const verified = await verifyEmailCode(code);

      if (!verified) return;

      showToast("Email verified!");

      // SMS OTP delivery is not wired up, so the phone step only exists in demo mode.
      if (DEMO_DATA_ENABLED) {
        setView("verify-phone");
      } else {
        router.push("/setup");
      }
    } finally {
      setBusy(false);
    }
  };

  const onResendCode = async () => {
    setResending(true);

    try {
      await resendVerificationEmail();
      showToast("Code resent! Check your inbox (and spam folder).", "info");
    } finally {
      setResending(false);
    }
  };

  const handleSocialLogin = (provider: "Google" | "Apple") => {
    setAuthenticated(true);
    showToast(`Signed in with ${provider}`);
    router.push("/setup");
  };

  return (
    <MobileShell bgClass="bg-white">
      <div className="flex-1 flex flex-col px-6 pt-safe pb-8">
        {/* Top Back Button */}
        <div className="pt-3 pb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (view === "login" || view === "signup") {
                router.push("/onboarding");
              } else {
                setView("login");
              }
            }}
            aria-label="Back"
            className="w-9 h-9 rounded-full bg-[#FAF9FF] border border-[#E9E5F1] flex items-center justify-center text-[#17152B]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => router.push("/home")}
            className="text-xs font-semibold text-[#77758A] hover:text-[#6025C7]"
          >
            Continue as Guest
          </button>
        </div>

        {(view === "login" || view === "signup") && (
          <>
            <div className="mb-5">
              <h1 className="text-[26px] font-extrabold text-[#17152B] tracking-tight">
                {view === "login" ? "Welcome Back!" : "Create Account"}
              </h1>
              <p className="mt-1 text-sm text-[#77758A]">
                {view === "login"
                  ? "Sign in to continue"
                  : "Join parents saving on school textbooks"}
              </p>
            </div>

            {/* Segmented Login / Sign Up Pill Toggle */}
            <div className="grid grid-cols-2 rounded-full bg-[#F5F1FF] p-1 mb-6 border border-[#E9E5F1]">
              <button
                type="button"
                onClick={() => setView("login")}
                className={`rounded-full py-2.5 text-sm font-bold transition-all ${
                  view === "login"
                    ? "bg-[#6025C7] text-white shadow-sm"
                    : "text-[#77758A]"
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setView("signup")}
                className={`rounded-full py-2.5 text-sm font-bold transition-all ${
                  view === "signup"
                    ? "bg-[#6025C7] text-white shadow-sm"
                    : "text-[#77758A]"
                }`}
              >
                Sign Up
              </button>
            </div>
          </>
        )}

        {/* LOGIN FORM */}
        {view === "login" && (
          <form
            onSubmit={loginForm.handleSubmit(onLoginSubmit)}
            className="flex-1 flex flex-col"
          >
            <div className="space-y-3.5">
              <div>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#77758A] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    placeholder="Email Address"
                    {...loginForm.register("email")}
                    className="w-full rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] pl-11 pr-4 py-3.5 text-sm text-[#17152B] placeholder:text-[#77758A] focus:outline-none focus:border-[#6025C7]"
                  />
                </div>
                {loginForm.formState.errors.email && (
                  <p className="mt-1 text-[11px] text-[#D94848] font-medium pl-1">
                    {loginForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#77758A] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="Password"
                    {...loginForm.register("password")}
                    className="w-full rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] pl-11 pr-11 py-3.5 text-sm text-[#17152B] placeholder:text-[#77758A] focus:outline-none focus:border-[#6025C7]"
                  />
                  <button
                    type="button"
                    aria-label={showPass ? "Hide password" : "Show password"}
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#77758A] p-1"
                  >
                    {showPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {loginForm.formState.errors.password && (
                  <p className="mt-1 text-[11px] text-[#D94848] font-medium pl-1">
                    {loginForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center gap-2 text-xs font-medium text-[#77758A] cursor-pointer">
                  <input
                    type="checkbox"
                    {...loginForm.register("remember")}
                    className="w-4 h-4 rounded border-[#E9E5F1] accent-[#6025C7]"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => setView("forgot")}
                  className="text-xs font-bold text-[#6025C7]"
                >
                  Forgot?
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 w-full rounded-full bg-gradient-to-r from-[#6025C7] to-[#43158F] py-3.5 text-sm font-bold text-white shadow-[0_10px_22px_rgba(96,37,199,0.3)] active:scale-[0.98] transition-transform"
            >
              Sign In
            </button>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E9E5F1]" />
              <span className="text-xs font-medium text-[#77758A]">or</span>
              <div className="h-px flex-1 bg-[#E9E5F1]" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSocialLogin("Google")}
                className="rounded-2xl border border-[#E9E5F1] bg-white py-3 flex items-center justify-center gap-2 text-xs font-bold text-[#17152B] hover:bg-[#FAF9FF]"
              >
                <span className="w-5 h-5 rounded-full bg-[#FFF] flex items-center justify-center text-sm font-extrabold text-[#EA4335]">
                  G
                </span>
                Google
              </button>
              <button
                type="button"
                onClick={() => handleSocialLogin("Apple")}
                className="rounded-2xl border border-[#E9E5F1] bg-white py-3 flex items-center justify-center gap-2 text-xs font-bold text-[#17152B] hover:bg-[#FAF9FF]"
              >
                <svg className="w-4 h-4 fill-[#17152B]" viewBox="0 0 24 24">
                  <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                </svg>
                Apple
              </button>
            </div>

            <p className="mt-auto pt-6 text-center text-xs text-[#77758A]">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => setView("signup")}
                className="font-bold text-[#6025C7]"
              >
                Sign Up
              </button>
            </p>
          </form>
        )}

        {/* SIGN UP FORM */}
        {view === "signup" && (
          <form
            onSubmit={signupForm.handleSubmit(onSignupSubmit)}
            className="flex-1 flex flex-col"
          >
            <div className="space-y-3">
              <div>
                <div className="relative">
                  <User className="w-4 h-4 text-[#77758A] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Full Name"
                    {...signupForm.register("fullName")}
                    className="w-full rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] pl-11 pr-4 py-3.5 text-sm text-[#17152B] focus:outline-none focus:border-[#6025C7]"
                  />
                </div>
                {signupForm.formState.errors.fullName && (
                  <p className="mt-1 text-[11px] text-[#D94848] pl-1">
                    {signupForm.formState.errors.fullName.message}
                  </p>
                )}
              </div>

              <div>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#77758A] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    placeholder="Email Address"
                    {...signupForm.register("email")}
                    className="w-full rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] pl-11 pr-4 py-3.5 text-sm text-[#17152B] focus:outline-none focus:border-[#6025C7]"
                  />
                </div>
                {signupForm.formState.errors.email && (
                  <p className="mt-1 text-[11px] text-[#D94848] pl-1">
                    {signupForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#77758A] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    placeholder="+234 803 000 0000"
                    {...signupForm.register("phone")}
                    className="w-full rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] pl-11 pr-4 py-3.5 text-sm text-[#17152B] focus:outline-none focus:border-[#6025C7]"
                  />
                </div>
                {signupForm.formState.errors.phone && (
                  <p className="mt-1 text-[11px] text-[#D94848] pl-1">
                    {signupForm.formState.errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#77758A] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="Create Password"
                    {...signupForm.register("password")}
                    className="w-full rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] pl-11 pr-11 py-3.5 text-sm text-[#17152B] focus:outline-none focus:border-[#6025C7]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#77758A] p-1"
                  >
                    {showPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {signupForm.formState.errors.password && (
                  <p className="mt-1 text-[11px] text-[#D94848] pl-1">
                    {signupForm.formState.errors.password.message}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 w-full rounded-full bg-gradient-to-r from-[#6025C7] to-[#43158F] py-3.5 text-sm font-bold text-white shadow-[0_10px_22px_rgba(96,37,199,0.3)]"
            >
              Create Account
            </button>

            <p className="mt-auto pt-6 text-center text-xs text-[#77758A]">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => setView("login")}
                className="font-bold text-[#6025C7]"
              >
                Login
              </button>
            </p>
          </form>
        )}

        {/* FORGOT PASSWORD */}
        {view === "forgot" && (
          <form
            onSubmit={forgotForm.handleSubmit(onForgotSubmit)}
            className="flex-1 flex flex-col"
          >
            <h1 className="text-2xl font-extrabold text-[#17152B]">
              Forgot Password?
            </h1>
            <p className="mt-1.5 text-xs text-[#77758A] leading-relaxed">
              Enter your registered email address and we will email you a secure
              link to reset your password.
            </p>
            <div className="mt-6">
              <div className="relative">
                <Mail className="w-4 h-4 text-[#77758A] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="Email Address"
                  {...forgotForm.register("email")}
                  className="w-full rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] pl-11 pr-4 py-3.5 text-sm"
                />
              </div>
              {forgotForm.formState.errors.email && (
                <p className="mt-1 text-[11px] text-[#D94848]">
                  {forgotForm.formState.errors.email.message}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={busy}
              className="mt-6 w-full rounded-full bg-[#6025C7] py-3.5 text-sm font-bold text-white disabled:opacity-60"
            >
              {busy ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        )}

        {/* EMAIL VERIFICATION */}
        {view === "verify-email" && (
          <div className="flex-1 flex flex-col">
            <div className="w-12 h-12 rounded-2xl bg-[#EEE7FF] text-[#6025C7] flex items-center justify-center mb-4">
              <Mail className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#17152B]">
              Verify Your Email
            </h1>
            <p className="mt-1.5 text-xs text-[#77758A] leading-relaxed">
              Enter the 4-digit code sent to your email address. Can&apos;t
              find it? Check your spam or junk folder too.
            </p>
            <div className="mt-6 grid grid-cols-4 gap-3">
              {otpCode.map((digit, i) => (
                <input
                  key={i}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  aria-label={`Verification digit ${i + 1}`}
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "").slice(-1);
                    const next = [...otpCode];
                    next[i] = value;
                    setOtpCode(next);

                    if (value) {
                      const inputs = e.currentTarget.parentElement?.querySelectorAll("input");
                      inputs?.[i + 1]?.focus();
                    }
                  }}
                  className="h-14 rounded-2xl border border-[#E9E5F1] bg-[#FAF9FF] text-center text-xl font-extrabold text-[#17152B] focus:border-[#6025C7] focus:outline-none"
                />
              ))}
            </div>
            <button
              type="button"
              onClick={onVerifyEmail}
              disabled={busy || resending}
              className="mt-6 w-full rounded-full bg-[#6025C7] py-3.5 text-sm font-bold text-white disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {busy && (
                <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
              )}
              {busy ? "Verifying..." : "Verify Email"}
            </button>
            <button
              type="button"
              onClick={onResendCode}
              disabled={busy || resending}
              className="mt-3 text-xs font-bold text-[#6025C7] disabled:opacity-60"
            >
              {resending ? "Resending code..." : "Didn't get it? Resend code"}
            </button>
          </div>
        )}

        {/* PHONE VERIFICATION */}
        {view === "verify-phone" && (
          <div className="flex-1 flex flex-col">
            <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#16A36A] flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#17152B]">
              Verify Phone Number
            </h1>
            <p className="mt-1.5 text-xs text-[#77758A] leading-relaxed">
              Enter the 4-digit SMS OTP to complete parent verification.
              This step is part of the demo flow.
            </p>
            <div className="mt-6 grid grid-cols-4 gap-3">
              {phoneOtp.map((digit, i) => (
                <input
                  key={i}
                  maxLength={1}
                  value={digit}
                  onChange={(e) => {
                    const next = [...phoneOtp];
                    next[i] = e.target.value.replace(/\D/g, "").slice(-1);
                    setPhoneOtp(next);
                  }}
                  className="h-14 rounded-2xl border border-[#E9E5F1] bg-[#FAF9FF] text-center text-xl font-extrabold text-[#17152B] focus:border-[#6025C7] focus:outline-none"
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                updateUserProfile({ phoneVerified: true });
                setAuthenticated(true);
                showToast("Phone verified!");
                router.push("/setup");
              }}
              className="mt-6 w-full rounded-full bg-[#6025C7] py-3.5 text-sm font-bold text-white"
            >
              Complete Verification
            </button>
          </div>
        )}
      </div>
    </MobileShell>
  );
}

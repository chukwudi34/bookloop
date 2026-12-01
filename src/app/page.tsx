"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { BottomSheet } from "@/components/modals/BottomSheet";
import { ASSETS } from "@/lib/assets";

export default function SplashWelcomePage() {
  const [learnMoreOpen, setLearnMoreOpen] = useState(false);

  return (
    <MobileShell bgClass="bg-white">
      <div className="relative flex-1 flex flex-col items-center justify-between px-6 pt-12 pb-8 overflow-hidden">
        {/* Soft lavender top radial aura matching reference */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[380px] h-[260px] rounded-full bg-[#EEE7FF]/75 blur-3xl"
        />

        {/* Brand Logo Header */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 flex flex-col items-center text-center mt-2"
        >
          <img
            src={ASSETS.branding.mark}
            alt="BookLoop mark"
            className="w-20 h-16 object-contain"
          />
          <h1 className="mt-2 text-[34px] font-extrabold tracking-tight text-[#43158F] leading-none">
            BookLoop
          </h1>
          <p className="mt-1.5 text-[12px] font-medium text-[#77758A] tracking-wide">
            Buy · Sell · Exchange · Reuse
          </p>
        </motion.div>

        {/* Headline + Tagline */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 text-center mt-6 px-2"
        >
          <h2 className="text-[26px] font-extrabold text-[#17152B] leading-[1.18]">
            Give Books
            <br />
            Another Chance!
          </h2>
          <p className="mt-3 text-sm font-medium text-[#77758A] leading-relaxed">
            Save money. Support
            <br />
            another learner.
          </p>
        </motion.div>

        {/* Stack of Books Illustration */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 w-full flex items-center justify-center my-3"
        >
          <img
            src={ASSETS.onboarding.splashBooks}
            alt="Stack of colorful educational textbooks"
            className="w-[240px] h-[210px] object-contain"
          />
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full flex flex-col items-center gap-3.5"
        >
          <Link
            href="/onboarding"
            className="w-full rounded-full bg-gradient-to-r from-[#6025C7] to-[#43158F] py-4 px-6 text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(96,37,199,0.34)] flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setLearnMoreOpen(true)}
              className="text-sm font-bold text-[#6025C7] py-1 px-2"
            >
              Learn More
            </button>
            <span className="text-[#E9E5F1]">|</span>
            <Link
              href="/home"
              className="text-sm font-semibold text-[#77758A] hover:text-[#6025C7] py-1 px-2"
            >
              Browse Demo
            </Link>
          </div>
        </motion.div>
      </div>

      <BottomSheet
        open={learnMoreOpen}
        onClose={() => setLearnMoreOpen(false)}
        title="How BookLoop Works"
      >
        <div className="space-y-3">
          <div className="flex items-start gap-3 rounded-2xl bg-[#FAF9FF] p-3.5 border border-[#E9E5F1]">
            <div className="w-9 h-9 rounded-xl bg-[#EEE7FF] text-[#6025C7] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#17152B]">
                School-Matched Textbooks
              </p>
              <p className="text-[11px] text-[#77758A] mt-0.5 leading-relaxed">
                Find approved Primary &amp; Secondary textbooks used at schools in
                Ijebu Ode, Abeokuta, Lagos, and Ibadan.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-[#FAF9FF] p-3.5 border border-[#E9E5F1]">
            <div className="w-9 h-9 rounded-xl bg-[#DCFCE7] text-[#16A36A] flex items-center justify-center shrink-0">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#17152B]">
                Buy, Sell, Exchange &amp; Donate
              </p>
              <p className="text-[11px] text-[#77758A] mt-0.5 leading-relaxed">
                Save up to 60% every term or swap outgrown books directly with
                verified parents.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-[#FAF9FF] p-3.5 border border-[#E9E5F1]">
            <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#17152B]">
                Safe School &amp; Community Pickups
              </p>
              <p className="text-[11px] text-[#77758A] mt-0.5 leading-relaxed">
                Meet at your child&apos;s school gate or verified community
                pickup hubs.
              </p>
            </div>
          </div>

          <div className="pt-2 grid grid-cols-2 gap-2.5">
            <Link
              href="/auth"
              onClick={() => setLearnMoreOpen(false)}
              className="rounded-full border border-[#6025C7] py-3 text-center text-xs font-bold text-[#6025C7]"
            >
              Sign In
            </Link>
            <Link
              href="/home"
              onClick={() => setLearnMoreOpen(false)}
              className="rounded-full bg-[#6025C7] py-3 text-center text-xs font-bold text-white flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Enter App
            </Link>
          </div>
        </div>
      </BottomSheet>
    </MobileShell>
  );
}

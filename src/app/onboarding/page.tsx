"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { ASSETS } from "@/lib/assets";

const SLIDES = [
  {
    id: 0,
    title: "Share. Save. Learn.",
    description:
      "Buy and sell used textbooks within your school community.",
    image: ASSETS.onboarding.slide1,
  },
  {
    id: 1,
    title: "Save Money Every Term.",
    description:
      "Get verified school textbooks for up to 60% less than bookstore prices.",
    image: ASSETS.onboarding.slide2,
  },
  {
    id: 2,
    title: "Support Another Learner.",
    description:
      "Donate or pass down outgrown books to help students thrive.",
    image: ASSETS.onboarding.slide3,
  },
  {
    id: 3,
    title: "Give Books Another Life.",
    description:
      "Exchange textbooks effortlessly when your child moves to a new class.",
    image: ASSETS.onboarding.slide4,
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const current = SLIDES[step];
  const isLast = step === SLIDES.length - 1;

  const handleNext = () => {
    if (isLast) {
      router.push("/auth");
    } else {
      setStep((s) => s + 1);
    }
  };

  return (
    <MobileShell bgClass="bg-white">
      <div className="flex-1 flex flex-col justify-between px-6 pt-10 pb-8">
        {/* Top Illustration Area */}
        <div className="flex-1 flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25 }}
              className="w-full flex flex-col items-center text-center"
            >
              <div className="w-full max-w-[300px] aspect-square flex items-center justify-center mb-6">
                <img
                  src={current.image}
                  alt={current.title}
                  className="w-full h-full object-contain rounded-3xl"
                />
              </div>

              <h1 className="text-[24px] font-extrabold text-[#17152B] tracking-tight">
                {current.title}
              </h1>
              <p className="mt-3 text-sm text-[#77758A] leading-relaxed max-w-[270px]">
                {current.description}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Progress Dots + CTA */}
        <div className="w-full flex flex-col items-center gap-5 pt-4">
          <div className="flex items-center gap-2" role="tablist" aria-label="Onboarding steps">
            {SLIDES.map((slide, idx) => {
              const active = idx === step;
              return (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => setStep(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    active ? "w-7 bg-[#6025C7]" : "w-2 bg-[#D9D2EB]"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="w-full rounded-full bg-gradient-to-r from-[#6025C7] to-[#43158F] py-4 px-6 text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(96,37,199,0.32)] flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
          >
            <span>{isLast ? "Get Started" : "Next"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <Link
            href="/auth"
            className="text-sm font-semibold text-[#77758A] hover:text-[#6025C7] py-1"
          >
            Skip
          </Link>
        </div>
      </div>
    </MobileShell>
  );
}

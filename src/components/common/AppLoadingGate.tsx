"use client";

import React from "react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { ASSETS } from "@/lib/assets";
import { useBookLoop } from "@/lib/store";

export function AppLoadingGate({ children }: { children: React.ReactNode }) {
  const { hydrated } = useBookLoop();

  if (!hydrated) {
    return (
      <MobileShell bgClass="bg-white">
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <img
            src={ASSETS.branding.mark}
            alt="Buk2Buk mark"
            className="w-16 h-14 object-contain animate-pulse"
          />
          <div className="h-8 w-8 rounded-full border-4 border-[#EEE7FF] border-t-[#6025C7] animate-spin" />
        </div>
      </MobileShell>
    );
  }

  return <>{children}</>;
}

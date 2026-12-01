"use client";

import React from "react";
import Link from "next/link";
import { WifiOff, RefreshCw, Home } from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { ASSETS } from "@/lib/assets";

export default function OfflinePage() {
  return (
    <MobileShell bgClass="bg-white">
      <div className="flex-1 flex flex-col items-center justify-center px-7 text-center">
        <img
          src={ASSETS.branding.mark}
          alt="BookLoop"
          className="w-16 h-14 object-contain mb-4"
        />
        <div className="w-16 h-16 rounded-full bg-[#EEE7FF] text-[#6025C7] flex items-center justify-center mb-4">
          <WifiOff className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-extrabold text-[#17152B]">
          You&apos;re Offline
        </h1>
        <p className="mt-2 text-xs text-[#77758A] leading-relaxed max-w-[270px]">
          No internet connection detected. Your saved books and cached library
          remain available on this device.
        </p>

        <div className="mt-6 w-full space-y-2.5">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full rounded-full bg-[#6025C7] py-3.5 text-sm font-bold text-white flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(96,37,199,0.28)]"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/home"
            className="w-full rounded-full border border-[#E9E5F1] bg-[#FAF9FF] py-3.5 text-sm font-bold text-[#6025C7] flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            Go to Cached Home
          </Link>
        </div>
      </div>
    </MobileShell>
  );
}

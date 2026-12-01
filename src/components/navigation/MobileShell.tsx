"use client";

import React from "react";
import { Download, Smartphone } from "lucide-react";
import { ASSETS } from "@/lib/assets";
import { ApiStatusBanner } from "@/components/common/ApiStatusBanner";
import { BottomNav } from "./BottomNav";

interface MobileShellProps {
  children: React.ReactNode;
  showBottomNav?: boolean;
  bgClass?: string;
}

export function MobileShell({
  children,
  showBottomNav = false,
  bgClass = "bg-[#FAF9FF]",
}: MobileShellProps) {
  return (
    <div className="min-h-dvh w-full bg-[#EFEAFE] flex justify-center">
      {/* Desktop subtle ambient indicator (never alters mobile UI layout) */}
      <aside className="hidden xl:flex fixed left-8 top-1/2 -translate-y-1/2 w-64 flex-col gap-3 rounded-3xl bg-white/90 backdrop-blur border border-[#E9E5F1] p-5 shadow-sm">
        <img
          src={ASSETS.branding.logo}
          alt="BookLoop"
          className="h-10 w-auto object-contain object-left"
        />
        <p className="text-xs font-medium text-[#77758A] leading-relaxed">
          Mobile-first educational textbook PWA. Resize or open on your phone for
          the native standalone experience.
        </p>
        <div className="flex items-center gap-2 rounded-2xl bg-[#F5F1FF] p-3 text-xs text-[#43158F] font-semibold">
          <Smartphone className="w-4 h-4 shrink-0 text-[#6025C7]" />
          <span>360px–430px Mobile View</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[#77758A]">
          <Download className="w-3.5 h-3.5 text-[#16A36A]" />
          <span>Installable on Android &amp; iOS</span>
        </div>
      </aside>

      <main
        className={`relative w-full min-w-0 max-w-[430px] min-h-dvh ${bgClass} flex flex-col sm:border-x sm:border-[#E9E5F1] sm:shadow-[0_14px_48px_rgba(67,21,143,0.12)] overflow-x-hidden`}
      >
        <ApiStatusBanner />
        <div className={`flex-1 flex flex-col ${showBottomNav ? "pb-24" : ""}`}>
          {children}
        </div>
        {showBottomNav && <BottomNav />}
      </main>
    </div>
  );
}

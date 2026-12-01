"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { useBookLoop } from "@/lib/store";

export function ApiStatusBanner() {
  const { apiStatus, loadError, reload } = useBookLoop();

  if (apiStatus !== "offline" || !loadError) return null;

  return (
    <div className="mx-4 mt-3 rounded-2xl border border-[#F3D4D4] bg-[#FDF3F3] p-3 flex items-start gap-2.5">
      <AlertTriangle className="w-4 h-4 text-[#D94848] shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-bold text-[#B33A3A]">
          Can&apos;t reach BookLoop
        </p>
        <p className="text-[11px] text-[#8A5A5A] leading-snug">{loadError}</p>
      </div>
      <button
        type="button"
        onClick={reload}
        className="flex items-center gap-1 rounded-full bg-[#D94848] px-2.5 py-1 text-[10px] font-bold text-white shrink-0"
      >
        <RefreshCw className="w-3 h-3" />
        Retry
      </button>
    </div>
  );
}

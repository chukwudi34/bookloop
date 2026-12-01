import React from "react";

export function BookGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl bg-white border border-[#E9E5F1] p-2.5 animate-pulse"
        >
          <div className="aspect-[4/3.6] rounded-xl bg-[#EEE7FF]" />
          <div className="mt-3 h-3.5 w-4/5 rounded bg-[#E9E5F1]" />
          <div className="mt-1.5 h-3 w-3/5 rounded bg-[#F5F1FF]" />
          <div className="mt-3 flex items-center justify-between">
            <div className="h-4 w-14 rounded bg-[#EEE7FF]" />
            <div className="h-4 w-12 rounded-full bg-[#E9E5F1]" />
          </div>
        </div>
      ))}
    </div>
  );
}

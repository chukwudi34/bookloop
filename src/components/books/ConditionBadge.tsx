import React from "react";
import type { BookCondition, ListingMode } from "@/types";
import { cn } from "@/lib/format";

export function ConditionBadge({
  condition,
  mode,
  withDot = false,
  className,
}: {
  condition: BookCondition;
  mode?: ListingMode;
  withDot?: boolean;
  className?: string;
}) {
  const isFree = mode === "Donate";
  const isExchange = mode === "Exchange";
  const isNew = condition === "New";

  const tone = isFree
    ? "bg-[#DCFCE7] text-[#16A36A]"
    : isExchange
    ? "bg-[#EEE7FF] text-[#6025C7]"
    : isNew
    ? "bg-[#DBEAFE] text-[#1D4ED8]"
    : "bg-[#DCFCE7] text-[#16A36A]";

  const label = isFree ? "Free" : isExchange ? "Exchange" : condition;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold leading-tight",
        tone,
        className
      )}
    >
      {withDot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full",
            isExchange
              ? "bg-[#6025C7]"
              : isNew
              ? "bg-[#1D4ED8]"
              : "bg-[#16A36A]"
          )}
        />
      )}
      {label}
    </span>
  );
}

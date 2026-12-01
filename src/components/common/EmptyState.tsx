import React from "react";
import { BookOpen } from "lucide-react";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl bg-white border border-[#E9E5F1] px-6 py-10 text-center flex flex-col items-center">
      <div className="w-14 h-14 rounded-2xl bg-[#EEE7FF] text-[#6025C7] flex items-center justify-center mb-3">
        {icon ?? <BookOpen className="w-6 h-6" />}
      </div>
      <h3 className="text-base font-bold text-[#17152B]">{title}</h3>
      <p className="mt-1.5 text-xs text-[#77758A] max-w-[260px] leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

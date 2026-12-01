import React from "react";
import { calcDiscountPercent, formatNaira } from "@/lib/format";

export function PriceDisplay({
  price,
  originalPrice,
  size = "md",
  showDiscount = false,
}: {
  price: number;
  originalPrice?: number;
  size?: "sm" | "md" | "lg";
  showDiscount?: boolean;
}) {
  const discount = originalPrice ? calcDiscountPercent(price, originalPrice) : 0;

  return (
    <div className="flex items-center flex-wrap gap-2">
      <span
        className={
          size === "lg"
            ? "text-2xl font-extrabold text-[#6025C7]"
            : size === "md"
            ? "text-[15px] font-extrabold text-[#6025C7]"
            : "text-sm font-bold text-[#6025C7]"
        }
      >
        {formatNaira(price)}
      </span>
      {originalPrice && originalPrice > price && price > 0 && (
        <span
          className={
            size === "lg"
              ? "text-sm text-[#77758A] line-through font-medium"
              : "text-xs text-[#77758A] line-through"
          }
        >
          {formatNaira(originalPrice)}
        </span>
      )}
      {showDiscount && discount > 0 && (
        <span className="ml-auto rounded-full bg-[#6025C7] px-3 py-1 text-xs font-bold text-white">
          {discount}% OFF
        </span>
      )}
    </div>
  );
}

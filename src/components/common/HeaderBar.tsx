"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ShoppingBag } from "lucide-react";
import { useBookLoop } from "@/lib/store";

interface HeaderBarProps {
  title?: string;
  backHref?: string;
  showBack?: boolean;
  showCart?: boolean;
  rightSlot?: React.ReactNode;
  transparent?: boolean;
}

export function HeaderBar({
  title,
  backHref,
  showBack = true,
  showCart = false,
  rightSlot,
  transparent = false,
}: HeaderBarProps) {
  const router = useRouter();
  const { cart } = useBookLoop();
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleBack = () => {
    if (backHref) {
      router.push(backHref);
    } else {
      router.back();
    }
  };

  return (
    <header
      className={`sticky top-0 z-20 px-4 pt-safe pb-3 flex items-center justify-between gap-3 ${
        transparent
          ? "bg-transparent"
          : "bg-[#FAF9FF]/95 backdrop-blur-md border-b border-[#E9E5F1]/60"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {showBack && (
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back"
            className="w-9 h-9 rounded-full bg-white border border-[#E9E5F1] flex items-center justify-center text-[#17152B] shadow-xs active:scale-95 transition-transform shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        {title && (
          <h1 className="text-[17px] font-bold text-[#17152B] truncate">
            {title}
          </h1>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {showCart && (
          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="relative w-9 h-9 rounded-full bg-white border border-[#E9E5F1] flex items-center justify-center text-[#17152B] shadow-xs"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#6025C7] text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
        )}
        {rightSlot}
      </div>
    </header>
  );
}

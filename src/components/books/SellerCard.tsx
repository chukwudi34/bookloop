import React from "react";
import { ShieldCheck, Star } from "lucide-react";
import type { Seller } from "@/types";
import { ASSETS } from "@/lib/assets";
import { SafeImage } from "@/components/common/SafeImage";

export function SellerCard({
  seller,
  compact = false,
}: {
  seller: Seller;
  compact?: boolean;
}) {
  return (
    <div className="rounded-2xl bg-white border border-[#E9E5F1] p-3.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <SafeImage
          src={seller.avatar}
          fallbackSrc={ASSETS.profiles.placeholder}
          alt={seller.name}
          className="w-12 h-12 rounded-full object-cover border border-[#E9E5F1] shrink-0"
        />
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#17152B] truncate">
            {seller.name}
          </p>
          <p className="text-xs text-[#77758A]">
            Member since {seller.memberSince}
          </p>
          {seller.verified && (
            <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#16A36A]">
              <ShieldCheck className="w-3.5 h-3.5 fill-[#16A36A]/15" />
              <span>Verified Seller</span>
            </div>
          )}
        </div>
      </div>

      {!compact && (
        <div className="text-right shrink-0">
          <div className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2.5 py-1 text-xs font-bold text-[#17152B]">
            <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
            <span>{seller.rating.toFixed(1)}</span>
          </div>
          <p className="text-[11px] text-[#77758A] mt-1">{seller.location}</p>
        </div>
      )}
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { Heart, MapPin } from "lucide-react";
import type { BookListing } from "@/types";
import { useBookLoop } from "@/lib/store";
import { formatNaira, cn } from "@/lib/format";
import { ASSETS } from "@/lib/assets";
import { SafeImage } from "@/components/common/SafeImage";
import { ConditionBadge } from "./ConditionBadge";

export function BookCard({
  book,
  showSeller = false,
}: {
  book: BookListing;
  showSeller?: boolean;
}) {
  const { wishlistIds, toggleWishlist, getSeller } = useBookLoop();
  const isSaved = wishlistIds.includes(book.id);
  const seller = getSeller(book.sellerId);

  return (
    <div className="group rounded-2xl bg-white border border-[#E9E5F1] p-2.5 shadow-[0_4px_16px_rgba(23,21,43,0.04)] flex flex-col">
      <div className="relative aspect-[4/3.6] w-full rounded-xl overflow-hidden bg-[#F5F1FF]">
        <Link href={`/books/${book.id}`} className="block w-full h-full">
          <SafeImage
            src={book.coverImage}
            fallbackSrc={ASSETS.books.placeholder}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        </Link>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(book.id);
          }}
          aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-sm active:scale-90 transition-transform"
        >
          <Heart
            className={cn(
              "w-3.5 h-3.5",
              isSaved ? "fill-[#D94848] text-[#D94848]" : "text-[#77758A]"
            )}
          />
        </button>
      </div>

      <Link href={`/books/${book.id}`} className="mt-2.5 flex-1 flex flex-col">
        <h3 className="text-[13px] font-bold text-[#17152B] leading-snug line-clamp-2">
          {book.title}
        </h3>

        {showSeller && (
          <p className="mt-1 flex items-center gap-1 text-[11px] text-[#77758A] truncate">
            <MapPin className="w-3 h-3 shrink-0 text-[#6025C7]" />
            <span className="truncate">
              {seller.name} · {book.location}
            </span>
          </p>
        )}

        <div className="mt-auto pt-2 flex items-center justify-between gap-1.5">
          <span className="text-[14px] font-extrabold text-[#6025C7]">
            {formatNaira(book.price)}
          </span>
          <ConditionBadge
            condition={book.condition}
            mode={book.listingMode}
          />
        </div>
      </Link>
    </div>
  );
}

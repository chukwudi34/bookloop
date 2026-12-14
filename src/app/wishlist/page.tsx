"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { HeaderBar } from "@/components/common/HeaderBar";
import { EmptyState } from "@/components/common/EmptyState";
import { ConditionBadge } from "@/components/books/ConditionBadge";
import { SafeImage } from "@/components/common/SafeImage";
import { useBookLoop } from "@/lib/store";
import { formatNaira } from "@/lib/format";
import { ASSETS } from "@/lib/assets";

export default function WishlistPage() {
  const { wishlistIds, getBookById, toggleWishlist, addToCart } =
    useBookLoop();

  const savedBooks = wishlistIds
    .map((id) => getBookById(id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  return (
    <MobileShell showBottomNav>
      <HeaderBar title={`Saved Books (${savedBooks.length})`} backHref="/profile" showCart />

      <div className="px-4 pt-3 pb-6 space-y-3">
        {savedBooks.length === 0 ? (
          <EmptyState
            icon={<Heart className="w-6 h-6" />}
            title="No saved textbooks"
            description="Tap the heart icon on any textbook to save it here for quick comparison."
            action={
              <Link
                href="/search"
                className="rounded-full bg-[#6025C7] px-5 py-2.5 text-xs font-bold text-white"
              >
                Discover Books
              </Link>
            }
          />
        ) : (
          savedBooks.map((book) => (
            <div
              key={book.id}
              className="rounded-2xl bg-white border border-[#E9E5F1] p-3 flex items-center gap-3"
            >
              <Link href={`/books/${book.id}`} className="shrink-0">
                <SafeImage
                  src={book.coverImage}
                  fallbackSrc={ASSETS.books.placeholder}
                  alt={book.title}
                  className="w-20 h-20 rounded-xl object-cover"
                />
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/books/${book.id}`}
                    className="text-sm font-bold text-[#17152B] truncate"
                  >
                    {book.title}
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(book.id)}
                    aria-label="Remove from wishlist"
                    className="text-[#77758A] hover:text-[#D94848] p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <ConditionBadge
                    condition={book.condition}
                    mode={book.listingMode}
                  />
                  <span className="text-[11px] font-semibold text-[#16A36A]">
                    {book.status}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-[#6025C7]">
                    {formatNaira(book.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => addToCart(book.id, 1)}
                    className="rounded-full bg-[#EEE7FF] text-[#6025C7] px-3 py-1.5 text-[11px] font-bold flex items-center gap-1"
                  >
                    <ShoppingBag className="w-3 h-3" />
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </MobileShell>
  );
}

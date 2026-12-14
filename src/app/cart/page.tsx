"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { HeaderBar } from "@/components/common/HeaderBar";
import { EmptyState } from "@/components/common/EmptyState";
import { SafeImage } from "@/components/common/SafeImage";
import { useBookLoop } from "@/lib/store";
import { formatNaira } from "@/lib/format";
import { ASSETS } from "@/lib/assets";

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    getBookById,
    updateCartQuantity,
    removeFromCart,
    showToast,
  } = useBookLoop();

  const [promoCode, setPromoCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);

  const items = cart
    .map((entry) => {
      const book = getBookById(entry.bookId);
      return book ? { ...entry, book } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = items.reduce(
    (sum, item) => sum + item.book.price * item.quantity,
    0
  );
  const deliveryEstimate = 0;
  const total = Math.max(0, subtotal + deliveryEstimate - appliedDiscount);
  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const applyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (code === "LOOP500" || code === "SAVE500") {
      setAppliedDiscount(500);
      showToast("₦500 Buk2Buk discount applied!");
    } else if (code === "BOOK10") {
      const disc = Math.round(subtotal * 0.1);
      setAppliedDiscount(disc);
      showToast(`10% discount (${formatNaira(disc)}) applied!`);
    } else {
      showToast("Try promo code LOOP500", "info");
    }
  };

  return (
    <MobileShell bgClass="bg-[#FAF9FF]">
      <HeaderBar title={`My Cart (${totalCount})`} backHref="/home" />

      <div className="flex-1 flex flex-col px-4 pt-3 pb-8">
        {items.length === 0 ? (
          <div className="my-auto">
            <EmptyState
              icon={<ShoppingBag className="w-6 h-6" />}
              title="Your cart is empty"
              description="Browse affordable used and new textbooks for Primary and Secondary classes."
              action={
                <Link
                  href="/search"
                  className="rounded-full bg-[#6025C7] px-6 py-3 text-xs font-bold text-white"
                >
                  Browse Textbooks
                </Link>
              }
            />
          </div>
        ) : (
          <>
            {/* Cart Items matching Screen 8 */}
            <div className="space-y-3">
              {items.map(({ book, quantity }) => (
                <div
                  key={book.id}
                  className="rounded-2xl bg-white border border-[#E9E5F1] p-3 flex items-center gap-3 shadow-xs"
                >
                  <Link href={`/books/${book.id}`} className="shrink-0">
                    <SafeImage
                      src={book.coverImage}
                      fallbackSrc={ASSETS.books.placeholder}
                      alt={book.title}
                      className="w-20 h-20 rounded-xl object-cover bg-[#F5F1FF]"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/books/${book.id}`}
                        className="text-sm font-bold text-[#17152B] leading-snug line-clamp-2"
                      >
                        {book.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(book.id)}
                        aria-label={`Remove ${book.title}`}
                        className="text-[#77758A] hover:text-[#D94848] p-1 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[15px] font-extrabold text-[#6025C7]">
                        {formatNaira(book.price)}
                      </span>

                      <div className="inline-flex items-center gap-2 rounded-full bg-[#F5F1FF] border border-[#E9E5F1] px-2 py-1">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            updateCartQuantity(book.id, quantity - 1)
                          }
                          className="w-6 h-6 rounded-full bg-white text-[#17152B] flex items-center justify-center shadow-2xs"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-extrabold text-[#17152B] min-w-[16px] text-center">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            updateCartQuantity(book.id, quantity + 1)
                          }
                          className="w-6 h-6 rounded-full bg-[#6025C7] text-white flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Discount Area */}
            <div className="mt-4 rounded-2xl bg-white border border-[#E9E5F1] p-3 flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#6025C7] shrink-0" />
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Promo code (try LOOP500)"
                className="flex-1 text-xs font-medium text-[#17152B] focus:outline-none"
              />
              <button
                type="button"
                onClick={applyPromo}
                className="rounded-full bg-[#EEE7FF] px-3.5 py-1.5 text-xs font-bold text-[#6025C7]"
              >
                Apply
              </button>
            </div>

            {/* Summary Card matching Screen 8 */}
            <div className="mt-4 rounded-2xl bg-white border border-[#E9E5F1] p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#77758A]">Subtotal</span>
                <span className="font-bold text-[#17152B]">
                  {formatNaira(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#77758A]">Delivery (Optional)</span>
                <span className="font-bold text-[#17152B]">
                  {formatNaira(deliveryEstimate)}
                </span>
              </div>
              {appliedDiscount > 0 && (
                <div className="flex items-center justify-between text-[#16A36A]">
                  <span>Promo Discount</span>
                  <span className="font-bold">
                    -{formatNaira(appliedDiscount)}
                  </span>
                </div>
              )}
              <div className="h-px bg-[#E9E5F1] my-1" />
              <div className="flex items-center justify-between text-base">
                <span className="font-extrabold text-[#17152B]">Total</span>
                <span className="font-extrabold text-[#17152B]">
                  {formatNaira(total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                router.push(`/checkout?discount=${appliedDiscount}`)
              }
              className="mt-auto pt-6"
            >
              <span className="w-full rounded-full bg-gradient-to-r from-[#6025C7] to-[#43158F] py-4 text-sm font-bold text-white shadow-[0_10px_24px_rgba(96,37,199,0.3)] flex items-center justify-center">
                Proceed to Checkout
              </span>
            </button>
          </>
        )}
      </div>
    </MobileShell>
  );
}

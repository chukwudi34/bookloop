"use client";

import React, { Suspense, use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookmarkCheck,
  ChevronLeft,
  Heart,
  MapPin,
  MessageCircle,
  Share2,
  ShieldCheck,
  Star,
  Tag,
} from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { ConditionBadge } from "@/components/books/ConditionBadge";
import { PriceDisplay } from "@/components/books/PriceDisplay";
import { SellerCard } from "@/components/books/SellerCard";
import { BottomSheet } from "@/components/modals/BottomSheet";
import { SafeImage } from "@/components/common/SafeImage";
import { useBookLoop } from "@/lib/store";
import { formatNaira, cn } from "@/lib/format";
import { ASSETS } from "@/lib/assets";

function BookDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const {
    user,
    getBookById,
    getSeller,
    wishlistIds,
    toggleWishlist,
    addToCart,
    reserveBook,
    startConversation,
    sendMessage,
    requestDonation,
    showToast,
  } = useBookLoop();

  const book = getBookById(id);
  const [activePhoto, setActivePhoto] = useState(0);
  const [activeTab, setActiveTab] = useState<"overview" | "details" | "seller">(
    "overview"
  );
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState(
    book ? String(Math.max(500, book.price - 300)) : "2000"
  );

  if (!book) {
    return (
      <MobileShell>
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <h1 className="text-lg font-bold text-[#17152B]">Book not found</h1>
          <p className="mt-1 text-xs text-[#77758A]">
            This textbook listing may have been removed.
          </p>
          <Link
            href="/search"
            className="mt-4 rounded-full bg-[#6025C7] px-5 py-2.5 text-xs font-bold text-white"
          >
            Browse Books
          </Link>
        </div>
      </MobileShell>
    );
  }

  const seller = getSeller(book.sellerId);
  const isOwnListing = book.sellerId === user.id;
  const isSaved = wishlistIds.includes(book.id);
  const savings = Math.max(0, book.originalPrice - book.price);

  const handleShare = async () => {
    const shareText = `${book.title} (${formatNaira(book.price)}) on Buk2Buk`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: book.title,
          text: shareText,
          url: window.location.href,
        });
        return;
      } catch {
        // user cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // ignore
    }
    showToast("Listing link copied to share!");
  };

  const handleChat = async () => {
    const convId = await startConversation(seller.id, book.id);
    if (convId) router.push(`/messages/${convId}`);
  };

  const handlePrimaryBuy = () => {
    if (book.listingMode === "Donate") {
      requestDonation(book);
      router.push("/donations");
      return;
    }
    if (book.listingMode === "Exchange") {
      router.push(`/exchange?wanted=${book.id}`);
      return;
    }
    addToCart(book.id, 1);
    router.push("/cart");
  };

  const handleSendOffer = async () => {
    const numeric = Number(offerAmount);
    if (!numeric || numeric <= 0) {
      showToast("Enter a valid offer amount in NGN", "error");
      return;
    }
    const convId = await startConversation(seller.id, book.id);
    if (!convId) return;
    sendMessage(
      convId,
      `Hi ${seller.name}, I'd like to offer ${formatNaira(numeric)} for ${book.title}.`,
      numeric
    );
    setOfferOpen(false);
    showToast(`Offer of ${formatNaira(numeric)} sent!`);
    router.push(`/messages/${convId}`);
  };

  return (
    <MobileShell bgClass="bg-white">
      <div className="pb-28">
        {/* Large Textbook Image Gallery matching Screen 7 */}
        <div className="relative w-full aspect-[4/3.1] bg-[#EEE7FF] overflow-hidden rounded-b-[28px]">
          <SafeImage
            src={book.gallery[activePhoto] || book.coverImage}
            fallbackSrc={ASSETS.books.placeholder}
            alt={book.title}
            className="w-full h-full object-cover"
          />

          {/* Top Floating Controls */}
          <div className="absolute top-3 left-3 right-3 pt-safe flex items-center justify-between">
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Back"
              className="w-9 h-9 rounded-full bg-white/95 backdrop-blur flex items-center justify-center text-[#17152B] shadow-sm"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <ConditionBadge
                condition={book.condition}
                mode={book.listingMode}
                withDot
                className="px-3 py-1.5 text-xs shadow-sm bg-white/95 backdrop-blur"
              />
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share book"
                className="w-9 h-9 rounded-full bg-white/95 backdrop-blur flex items-center justify-center text-[#17152B] shadow-sm"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(book.id)}
                aria-label="Toggle wishlist"
                className="w-9 h-9 rounded-full bg-white/95 backdrop-blur flex items-center justify-center shadow-sm"
              >
                <Heart
                  className={cn(
                    "w-4 h-4",
                    isSaved
                      ? "fill-[#D94848] text-[#D94848]"
                      : "text-[#17152B]"
                  )}
                />
              </button>
            </div>
          </div>

          {book.gallery.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/25 backdrop-blur px-2.5 py-1 rounded-full">
              {book.gallery.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`View image ${idx + 1}`}
                  onClick={() => setActivePhoto(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    activePhoto === idx ? "w-5 bg-white" : "w-1.5 bg-white/60"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="px-4 pt-4 space-y-4">
          {/* Title, Price, Discount, Ratings matching Screen 7 */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#6025C7] bg-[#F5F1FF] px-2.5 py-0.5 rounded-full">
                {book.classLevel} · {book.subject}
              </span>
              {book.status === "Reserved" && (
                <span className="text-[11px] font-bold text-[#EBA43B] bg-[#FEF3C7] px-2.5 py-0.5 rounded-full">
                  Reserved
                </span>
              )}
            </div>

            <h1 className="mt-2 text-[22px] font-extrabold text-[#17152B] leading-tight">
              {book.title}
            </h1>

            <div className="mt-2">
              <PriceDisplay
                price={book.price}
                originalPrice={book.originalPrice}
                size="lg"
                showDiscount
              />
            </div>

            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs">
                <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
                <span className="font-bold text-[#17152B]">
                  {book.rating.toFixed(1)}
                </span>
                <span className="text-[#77758A]">
                  ({book.reviewCount} reviews)
                </span>
              </div>
              {savings > 0 && (
                <span className="text-[11px] font-bold text-[#16A36A]">
                  Save {formatNaira(savings)}
                </span>
              )}
            </div>
          </div>

          {/* Book Condition Card matching Screen 7 */}
          <div className="rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#DCFCE7] text-[#16A36A] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#17152B]">Book Condition</p>
              <p className="text-xs text-[#77758A]">{book.conditionDetail}</p>
            </div>
          </div>

          {/* Overview / Details / Seller Tabs */}
          <div className="grid grid-cols-3 rounded-full bg-[#F5F1FF] p-1 border border-[#E9E5F1]">
            {(["overview", "details", "seller"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-full py-2 text-xs font-bold capitalize transition-all ${
                  activeTab === tab
                    ? "bg-white text-[#6025C7] shadow-xs"
                    : "text-[#77758A]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === "overview" && (
            <div className="space-y-3">
              <p className="text-xs text-[#17152B] leading-relaxed">
                {book.description}
              </p>

              <div className="rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] p-3 flex items-center gap-2.5 text-xs">
                <MapPin className="w-4 h-4 text-[#6025C7] shrink-0" />
                <div>
                  <p className="font-bold text-[#17152B]">{book.school}</p>
                  <p className="text-[11px] text-[#77758A]">
                    Pickup available in {book.location}
                  </p>
                </div>
              </div>

              {!isOwnListing && (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => reserveBook(book.id)}
                  className="rounded-2xl border border-[#E9E5F1] bg-white py-2.5 px-3 text-xs font-bold text-[#17152B] flex items-center justify-center gap-1.5"
                >
                  <BookmarkCheck className="w-4 h-4 text-[#6025C7]" />
                  Reserve Book
                </button>
                <button
                  type="button"
                  onClick={() => setOfferOpen(true)}
                  className="rounded-2xl border border-[#E9E5F1] bg-white py-2.5 px-3 text-xs font-bold text-[#17152B] flex items-center justify-center gap-1.5"
                >
                  <Tag className="w-4 h-4 text-[#16A36A]" />
                  Make an Offer
                </button>
              </div>
              )}
            </div>
          )}

          {activeTab === "details" && (
            <div className="rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] divide-y divide-[#E9E5F1] text-xs">
              {[
                ["Subject", book.subject],
                ["Class Level", book.classLevel],
                ["Author", book.author],
                ["Publisher", book.publisher],
                ["Edition", book.edition],
                ["ISBN", book.isbn],
                ["School", book.school],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="px-4 py-2.5 flex items-center justify-between gap-3"
                >
                  <span className="text-[#77758A] font-medium">{label}</span>
                  <span className="text-[#17152B] font-bold text-right">
                    {val}
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === "seller" && (
            <div className="space-y-3">
              <SellerCard seller={seller} />
              <div className="rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] p-3.5 text-xs space-y-1.5">
                <p className="font-bold text-[#17152B]">School Community</p>
                <p className="text-[#77758A]">
                  {seller.school} · {seller.location}
                </p>
                <p className="text-[#16A36A] font-semibold">
                  {seller.responseTime}
                </p>
              </div>
            </div>
          )}

          {/* Seller Summary always visible below tabs matching Screen 7 */}
          {activeTab !== "seller" && <SellerCard seller={seller} compact />}
        </div>
      </div>

      {/* Sticky Bottom Action Bar matching Screen 7 */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-[430px] bg-white/95 backdrop-blur border-t border-[#E9E5F1] px-4 pt-3 pb-safe grid grid-cols-2 gap-3">
        {isOwnListing ? (
          <>
            <p className="col-span-2 text-center text-[11px] font-semibold text-[#77758A]">
              This is your own listing — you can&apos;t buy it.
            </p>
            <button
              type="button"
              onClick={() => router.push("/library")}
              className="rounded-full bg-gradient-to-r from-[#6025C7] to-[#43158F] py-3.5 text-sm font-bold text-white active:scale-[0.98] transition-transform"
            >
              Manage in Library
            </button>
            <button
              type="button"
              onClick={() => router.push("/search")}
              className="rounded-full border-2 border-[#6025C7] bg-white py-3.5 text-sm font-bold text-[#6025C7] active:scale-[0.98] transition-transform"
            >
              Browse Books
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={handleChat}
              className="rounded-full border-2 border-[#6025C7] bg-white py-3.5 text-sm font-bold text-[#6025C7] flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              <MessageCircle className="w-4 h-4" />
              Chat
            </button>
            <button
              type="button"
              onClick={handlePrimaryBuy}
              className="rounded-full bg-gradient-to-r from-[#6025C7] to-[#43158F] py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(96,37,199,0.3)] active:scale-[0.98] transition-transform"
            >
              {book.listingMode === "Donate"
                ? "Request Book"
                : book.listingMode === "Exchange"
                ? "Offer Swap"
                : "Buy Now"}
            </button>
          </>
        )}
      </div>

      {/* Make an Offer Modal */}
      <BottomSheet
        open={offerOpen}
        onClose={() => setOfferOpen(false)}
        title="Make an Offer"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#77758A]">
            Listed price for{" "}
            <span className="font-bold text-[#17152B]">{book.title}</span> is{" "}
            <span className="font-bold text-[#6025C7]">
              {formatNaira(book.price)}
            </span>
            . Suggest your price to {seller.name}.
          </p>
          <div>
            <label className="block text-xs font-bold text-[#17152B] mb-1.5">
              Your Offer (NGN)
            </label>
            <input
              type="number"
              value={offerAmount}
              onChange={(e) => setOfferAmount(e.target.value)}
              className="w-full rounded-2xl border border-[#E9E5F1] bg-[#FAF9FF] px-4 py-3 text-base font-extrabold text-[#6025C7]"
            />
          </div>
          <button
            type="button"
            onClick={handleSendOffer}
            className="w-full rounded-full bg-[#6025C7] py-3.5 text-sm font-bold text-white"
          >
            Send Offer via Chat
          </button>
        </div>
      </BottomSheet>
    </MobileShell>
  );
}

export default function BookDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <MobileShell bgClass="bg-white">
          <div className="p-4 pt-8 text-xs text-[#77758A]">
            Loading textbook details...
          </div>
        </MobileShell>
      }
    >
      <BookDetailsContent params={params} />
    </Suspense>
  );
}

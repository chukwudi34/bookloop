"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeftRight, Check, CheckCircle2, X } from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { HeaderBar } from "@/components/common/HeaderBar";
import { BottomSheet } from "@/components/modals/BottomSheet";
import { EmptyState } from "@/components/common/EmptyState";
import { SafeImage } from "@/components/common/SafeImage";
import { useBookLoop } from "@/lib/store";
import { formatNaira } from "@/lib/format";
import { ASSETS } from "@/lib/assets";

function ExchangeContent() {
  const searchParams = useSearchParams();
  const initialWanted = searchParams.get("wanted");
  const initialOffer = searchParams.get("offer");

  const {
    books,
    myBooks,
    exchanges,
    getSeller,
    sendExchangeOffer,
    respondExchangeOffer,
  } = useBookLoop();

  const exchangeCatalog = books.filter(
    (b) => b.listingMode === "Exchange" || b.listingMode === "Sale"
  );

  const [tab, setTab] = useState<"discover" | "incoming" | "outgoing">(
    "discover"
  );
  const [selectedWantedId, setSelectedWantedId] = useState<string>(
    initialWanted || exchangeCatalog[4]?.id || exchangeCatalog[0]?.id || ""
  );
  const [selectedOfferId, setSelectedOfferId] = useState<string>(
    initialOffer || myBooks[0]?.id || ""
  );
  const [cashAdjustment, setCashAdjustment] = useState("300");
  const [sheetOpen, setSheetOpen] = useState(
    Boolean(initialWanted || initialOffer)
  );
  const [confirmOpen, setConfirmOpen] = useState(false);

  const incoming = exchanges.filter((e) => e.direction === "incoming");
  const outgoing = exchanges.filter((e) => e.direction === "outgoing");

  const wantedBook = books.find((b) => b.id === selectedWantedId);
  const offeredBook = myBooks.find((b) => b.id === selectedOfferId);

  const handleOpenOffer = (bookId: string) => {
    setSelectedWantedId(bookId);
    setSheetOpen(true);
  };

  const handleSubmitOffer = () => {
    if (!wantedBook || !offeredBook) return;
    const partner = getSeller(wantedBook.sellerId);
    sendExchangeOffer({
      offeredBookId: offeredBook.id,
      offeredBookTitle: offeredBook.title,
      offeredBookCover: offeredBook.coverImage,
      wantedBookId: wantedBook.id,
      wantedBookTitle: wantedBook.title,
      wantedBookCover: wantedBook.coverImage,
      cashAdjustment: Math.max(0, Number(cashAdjustment) || 0),
      partnerName: partner.name,
      partnerAvatar: partner.avatar,
      school: wantedBook.school,
    });
    setSheetOpen(false);
    setConfirmOpen(true);
    setTab("outgoing");
  };

  return (
    <MobileShell showBottomNav>
      <HeaderBar title="Exchange Books" backHref="/home" showCart />

      <div className="px-4 pt-3 pb-6 space-y-4">
        {/* Hero Swap Strip */}
        <div className="rounded-2xl bg-gradient-to-r from-[#6025C7] to-[#43158F] p-4 text-white flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold">Swap Class Textbooks</h2>
            <p className="text-[11px] text-[#EEE7FF] mt-0.5">
              Trade last term&apos;s books for your child&apos;s next class
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="shrink-0 rounded-full bg-white text-[#6025C7] px-3.5 py-2 text-xs font-bold"
          >
            New Swap
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 rounded-full bg-[#EEE7FF] p-1">
          {(
            [
              ["discover", "Discover"],
              ["incoming", `Incoming (${incoming.length})`],
              ["outgoing", `Outgoing (${outgoing.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-full py-2 text-[11px] font-bold transition-all ${
                tab === id
                  ? "bg-[#6025C7] text-white shadow-xs"
                  : "text-[#43158F]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "discover" && (
          <div className="space-y-3">
            {exchangeCatalog.map((book) => {
              const seller = getSeller(book.sellerId);
              return (
                <div
                  key={book.id}
                  className="rounded-2xl bg-white border border-[#E9E5F1] p-3 flex items-center gap-3"
                >
                  <SafeImage
                    src={book.coverImage}
                    fallbackSrc={ASSETS.books.placeholder}
                    alt={book.title}
                    className="w-18 h-18 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold text-[#6025C7] bg-[#F5F1FF] px-2 py-0.5 rounded-full">
                      {book.classLevel}
                    </span>
                    <h3 className="mt-1 text-sm font-bold text-[#17152B] truncate">
                      {book.title}
                    </h3>
                    <p className="text-[11px] text-[#77758A] truncate">
                      {seller.name} · {book.school}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenOffer(book.id)}
                    className="shrink-0 rounded-full bg-[#EEE7FF] text-[#6025C7] px-3.5 py-2 text-xs font-bold flex items-center gap-1"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    Swap
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {tab === "incoming" && (
          <div className="space-y-3">
            {incoming.length === 0 ? (
              <EmptyState
                title="No incoming requests"
                description="When another parent wants to swap for your listed books, it appears here."
              />
            ) : (
              incoming.map((ex) => (
                <div
                  key={ex.id}
                  className="rounded-2xl bg-white border border-[#E9E5F1] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <SafeImage
                        src={ex.partnerAvatar}
                        fallbackSrc={ASSETS.profiles.placeholder}
                        alt={ex.partnerName}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-xs font-bold text-[#17152B]">
                          {ex.partnerName}
                        </p>
                        <p className="text-[10px] text-[#77758A]">{ex.school}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#FEF3C7] text-[#EBA43B] px-2.5 py-0.5 text-[10px] font-bold">
                      {ex.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl bg-[#FAF9FF] p-2.5 text-[11px]">
                    <div className="min-w-0">
                      <p className="text-[#77758A]">They Offer</p>
                      <p className="font-bold text-[#17152B] truncate">
                        {ex.offeredBookTitle}
                      </p>
                    </div>
                    <ArrowLeftRight className="w-4 h-4 text-[#6025C7]" />
                    <div className="min-w-0 text-right">
                      <p className="text-[#77758A]">For Your</p>
                      <p className="font-bold text-[#17152B] truncate">
                        {ex.wantedBookTitle}
                      </p>
                    </div>
                  </div>

                  {ex.cashAdjustment > 0 && (
                    <p className="text-[11px] font-semibold text-[#16A36A]">
                      Includes +{formatNaira(ex.cashAdjustment)} cash top-up
                    </p>
                  )}

                  {ex.status === "Pending" && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => respondExchangeOffer(ex.id, "Declined")}
                        className="rounded-full border border-[#E9E5F1] py-2 text-xs font-bold text-[#77758A] flex items-center justify-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        Decline
                      </button>
                      <button
                        type="button"
                        onClick={() => respondExchangeOffer(ex.id, "Accepted")}
                        className="rounded-full bg-[#16A36A] py-2 text-xs font-bold text-white flex items-center justify-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Accept Swap
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === "outgoing" && (
          <div className="space-y-3">
            {outgoing.map((ex) => (
              <div
                key={ex.id}
                className="rounded-2xl bg-white border border-[#E9E5F1] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#17152B]">
                    To {ex.partnerName}
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      ex.status === "Accepted"
                        ? "bg-[#DCFCE7] text-[#16A36A]"
                        : "bg-[#EEE7FF] text-[#6025C7]"
                    }`}
                  >
                    {ex.status}
                  </span>
                </div>
                <p className="text-xs text-[#77758A]">
                  Offering{" "}
                  <span className="font-bold text-[#17152B]">
                    {ex.offeredBookTitle}
                  </span>{" "}
                  for{" "}
                  <span className="font-bold text-[#17152B]">
                    {ex.wantedBookTitle}
                  </span>
                  {ex.cashAdjustment > 0
                    ? ` + ${formatNaira(ex.cashAdjustment)}`
                    : ""}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Exchange Offer Builder Sheet */}
      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Create Exchange Offer"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#17152B] mb-1.5">
              Book You Want
            </label>
            <select
              value={selectedWantedId}
              onChange={(e) => setSelectedWantedId(e.target.value)}
              className="w-full rounded-2xl border border-[#E9E5F1] bg-[#FAF9FF] px-3.5 py-3 text-xs font-bold text-[#17152B]"
            >
              {exchangeCatalog.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} ({b.classLevel})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#17152B] mb-1.5">
              Book You Offer from My Books
            </label>
            <select
              value={selectedOfferId}
              onChange={(e) => setSelectedOfferId(e.target.value)}
              className="w-full rounded-2xl border border-[#E9E5F1] bg-[#FAF9FF] px-3.5 py-3 text-xs font-bold text-[#17152B]"
            >
              {myBooks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} ({b.classLevel})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#17152B] mb-1.5">
              Optional Cash Adjustment (₦)
            </label>
            <div className="flex gap-2 mb-2">
              {["0", "300", "500", "1000"].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setCashAdjustment(amt)}
                  className={`flex-1 rounded-full py-1.5 text-xs font-bold border ${
                    cashAdjustment === amt
                      ? "border-[#6025C7] bg-[#F5F1FF] text-[#6025C7]"
                      : "border-[#E9E5F1] text-[#77758A]"
                  }`}
                >
                  {amt === "0" ? "₦0" : `+₦${amt}`}
                </button>
              ))}
            </div>
            <input
              type="number"
              value={cashAdjustment}
              onChange={(e) => setCashAdjustment(e.target.value)}
              className="w-full rounded-2xl border border-[#E9E5F1] bg-[#FAF9FF] px-4 py-2.5 text-xs font-bold"
            />
          </div>

          <button
            type="button"
            onClick={handleSubmitOffer}
            className="w-full rounded-full bg-[#6025C7] py-3.5 text-sm font-bold text-white"
          >
            Send Exchange Offer
          </button>
        </div>
      </BottomSheet>

      {/* Exchange Confirmation Sheet */}
      <BottomSheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Exchange Offer Sent"
      >
        <div className="text-center py-3 space-y-3">
          <div className="w-14 h-14 rounded-full bg-[#DCFCE7] text-[#16A36A] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-[#17152B]">
            Your swap proposal has been delivered!
          </p>
          <p className="text-xs text-[#77758A]">
            You&apos;ll receive a notification as soon as the other parent
            accepts.
          </p>
          <button
            type="button"
            onClick={() => setConfirmOpen(false)}
            className="w-full rounded-full bg-[#6025C7] py-3 text-xs font-bold text-white"
          >
            Done
          </button>
        </div>
      </BottomSheet>
    </MobileShell>
  );
}

export default function ExchangePage() {
  return (
    <Suspense fallback={<MobileShell><div className="p-6 text-xs">Loading exchanges...</div></MobileShell>}>
      <ExchangeContent />
    </Suspense>
  );
}

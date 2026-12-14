"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, HeartHandshake, MapPin, Plus } from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { HeaderBar } from "@/components/common/HeaderBar";
import { BottomSheet } from "@/components/modals/BottomSheet";
import { SafeImage } from "@/components/common/SafeImage";
import { ASSETS } from "@/lib/assets";
import { useBookLoop } from "@/lib/store";
import type { BookListing } from "@/types";

export default function DonationsPage() {
  const { books, donations, getSeller, requestDonation } = useBookLoop();

  const [tab, setTab] = useState<"available" | "history">("available");
  const [selectedBook, setSelectedBook] = useState<BookListing | null>(null);
  const [confirmedBook, setConfirmedBook] = useState<BookListing | null>(null);

  const donatedBooks = books.filter((b) => b.listingMode === "Donate");

  const handleRequest = (book: BookListing) => {
    requestDonation(book);
    setSelectedBook(null);
    setConfirmedBook(book);
  };

  return (
    <MobileShell showBottomNav>
      <HeaderBar
        title="Book Donations"
        backHref="/home"
        rightSlot={
          <Link
            href="/sell"
            className="rounded-full bg-[#E9FBF0] text-[#16A36A] px-3 py-1.5 text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            Donate
          </Link>
        }
      />

      <div className="px-4 pt-3 pb-6 space-y-4">
        <div className="rounded-2xl bg-[#E9FBF0] border border-[#D1F5DF] p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#16A36A] text-white flex items-center justify-center shrink-0">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-[#17152B]">
              Support Another Learner
            </h2>
            <p className="text-[11px] text-[#77758A] mt-0.5">
              Free school textbooks gifted by parents in your community.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 rounded-full bg-[#EEE7FF] p-1">
          <button
            type="button"
            onClick={() => setTab("available")}
            className={`rounded-full py-2 text-xs font-bold ${
              tab === "available" ? "bg-[#6025C7] text-white" : "text-[#43158F]"
            }`}
          >
            Available ({donatedBooks.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("history")}
            className={`rounded-full py-2 text-xs font-bold ${
              tab === "history" ? "bg-[#6025C7] text-white" : "text-[#43158F]"
            }`}
          >
            Donation History ({donations.length})
          </button>
        </div>

        {tab === "available" ? (
          <div className="space-y-3">
            {donatedBooks.map((book) => {
              const donor = getSeller(book.sellerId);
              return (
                <div
                  key={book.id}
                  className="rounded-2xl bg-white border border-[#E9E5F1] p-3.5 flex items-center gap-3"
                >
                  <SafeImage
                    src={book.coverImage}
                    fallbackSrc={ASSETS.books.placeholder}
                    alt={book.title}
                    className="w-20 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="rounded-full bg-[#DCFCE7] text-[#16A36A] px-2 py-0.5 text-[10px] font-bold">
                      Free Donation
                    </span>
                    <h3 className="mt-1 text-sm font-bold text-[#17152B] truncate">
                      {book.title}
                    </h3>
                    <p className="text-[11px] text-[#77758A] truncate">
                      {book.classLevel} · Donor: {donor.name}
                    </p>
                    <p className="text-[11px] text-[#77758A] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#16A36A]" />
                      {book.location}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedBook(book)}
                    className="shrink-0 rounded-full bg-[#16A36A] px-3.5 py-2 text-xs font-bold text-white"
                  >
                    Request
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {donations.map((record) => (
              <div
                key={record.id}
                className="rounded-2xl bg-white border border-[#E9E5F1] p-3.5 flex items-center gap-3"
              >
                <SafeImage
                  src={record.bookCover}
                  fallbackSrc={ASSETS.books.placeholder}
                  alt={record.bookTitle}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#17152B] truncate">
                      {record.bookTitle}
                    </p>
                    <span className="rounded-full bg-[#EEE7FF] text-[#6025C7] px-2.5 py-0.5 text-[10px] font-bold shrink-0">
                      {record.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#77758A] mt-0.5">
                    {record.school} · {record.date}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Donation Detail Sheet */}
      <BottomSheet
        open={Boolean(selectedBook)}
        onClose={() => setSelectedBook(null)}
        title="Donation Details"
      >
        {selectedBook && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <SafeImage
                src={selectedBook.coverImage}
                fallbackSrc={ASSETS.books.placeholder}
                alt={selectedBook.title}
                className="w-20 h-20 rounded-xl object-cover"
              />
              <div>
                <h3 className="text-base font-extrabold text-[#17152B]">
                  {selectedBook.title}
                </h3>
                <p className="text-xs text-[#77758A]">
                  {selectedBook.classLevel} · {selectedBook.condition}
                </p>
                <p className="text-xs font-bold text-[#16A36A] mt-1">
                  Free Community Gift
                </p>
              </div>
            </div>
            <p className="text-xs text-[#17152B] leading-relaxed">
              {selectedBook.description}
            </p>
            <div className="rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] p-3 text-xs">
              Pickup Point:{" "}
              <span className="font-bold text-[#17152B]">
                {selectedBook.school}, {selectedBook.location}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleRequest(selectedBook)}
              className="w-full rounded-full bg-[#16A36A] py-3.5 text-sm font-bold text-white"
            >
              Confirm Donation Request
            </button>
          </div>
        )}
      </BottomSheet>

      {/* Confirmation Sheet */}
      <BottomSheet
        open={Boolean(confirmedBook)}
        onClose={() => setConfirmedBook(null)}
        title="Donation Requested"
      >
        {confirmedBook && (
          <div className="text-center py-3 space-y-3">
            <div className="w-14 h-14 rounded-full bg-[#DCFCE7] text-[#16A36A] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-[#17152B]">
              Request sent for {confirmedBook.title}
            </h3>
            <p className="text-xs text-[#77758A]">
              Once approved, you can pick it up at {confirmedBook.school}.
            </p>
            <button
              type="button"
              onClick={() => {
                setConfirmedBook(null);
                setTab("history");
              }}
              className="w-full rounded-full bg-[#6025C7] py-3 text-xs font-bold text-white"
            >
              View Donation History
            </button>
          </div>
        )}
      </BottomSheet>
    </MobileShell>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Eye,
  HeartHandshake,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { EmptyState } from "@/components/common/EmptyState";
import { SafeImage } from "@/components/common/SafeImage";
import { useBookLoop } from "@/lib/store";
import { formatNaira } from "@/lib/format";
import { ASSETS } from "@/lib/assets";

type LibraryFilter = "All" | "Active" | "Sold" | "Ready to Reuse";

export default function MyBooksLibraryPage() {
  const router = useRouter();
  const { myBooks, updateMyBookStatus, relistMyBook } = useBookLoop();

  const [topTab, setTopTab] = useState<"books" | "sales">("books");
  const [filter, setFilter] = useState<LibraryFilter>("All");

  const filtered = useMemo(() => {
    const base =
      topTab === "sales"
        ? myBooks.filter((b) => b.listingMode === "Sale")
        : myBooks;

    if (filter === "All") return base;
    if (filter === "Active")
      return base.filter((b) => b.status === "Available");
    if (filter === "Sold") return base.filter((b) => b.status === "Sold");
    return base.filter((b) => b.status === "Ready to Reuse");
  }, [myBooks, topTab, filter]);

  const totalSalesEarnings = myBooks
    .filter((b) => b.status === "Sold")
    .reduce((sum, b) => sum + b.price, 0);

  return (
    <MobileShell showBottomNav bgClass="bg-[#FAF9FF]">
      <div className="px-4 pt-safe pb-4 space-y-4">
        {/* Top Segmented Header matching Screen 11 */}
        <header className="pt-3 border-b border-[#E9E5F1] flex items-center justify-around">
          <button
            type="button"
            onClick={() => setTopTab("books")}
            className={`pb-3 px-4 text-sm font-extrabold border-b-2 transition-colors ${
              topTab === "books"
                ? "border-[#6025C7] text-[#17152B]"
                : "border-transparent text-[#77758A]"
            }`}
          >
            My Books
          </button>
          <button
            type="button"
            onClick={() => setTopTab("sales")}
            className={`pb-3 px-4 text-sm font-extrabold border-b-2 transition-colors ${
              topTab === "sales"
                ? "border-[#6025C7] text-[#17152B]"
                : "border-transparent text-[#77758A]"
            }`}
          >
            My Sales
          </button>
        </header>

        {topTab === "sales" && (
          <div className="rounded-2xl bg-gradient-to-r from-[#6025C7] to-[#43158F] p-4 text-white flex items-center justify-between">
            <div>
              <p className="text-[11px] text-[#EEE7FF] font-medium">
                Completed Sales Earnings
              </p>
              <p className="text-xl font-extrabold mt-0.5">
                {formatNaira(totalSalesEarnings)}
              </p>
            </div>
            <Link
              href="/sell"
              className="rounded-full bg-white text-[#6025C7] px-3.5 py-2 text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Sell Book
            </Link>
          </div>
        )}

        {/* Filter Pills matching Screen 11 */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(["All", "Active", "Sold", "Ready to Reuse"] as LibraryFilter[]).map(
            (tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#17152B] text-white"
                      : "bg-[#EEE7FF] text-[#43158F]"
                  }`}
                >
                  {tab}
                </button>
              );
            }
          )}
        </div>

        {/* Book List Cards matching Screen 11 */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-6 h-6" />}
            title={`No ${filter.toLowerCase()} books`}
            description="List a textbook your child has completed to earn cash or exchange."
            action={
              <Link
                href="/sell"
                className="rounded-full bg-[#6025C7] px-5 py-2.5 text-xs font-bold text-white"
              >
                List a Textbook
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((book) => {
              const statusLabel =
                book.status === "Available" ? "Active" : book.status;
              const statusClass =
                book.status === "Available"
                  ? "bg-[#DCFCE7] text-[#16A36A]"
                  : book.status === "Sold"
                  ? "bg-[#F1F5F9] text-[#64748B]"
                  : "bg-[#EEE7FF] text-[#6025C7]";

              return (
                <div
                  key={book.id}
                  className="rounded-2xl bg-white border border-[#E9E5F1] p-3 shadow-xs space-y-3"
                >
                  <div className="flex items-start gap-3">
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
                          className="text-sm font-bold text-[#17152B] leading-snug"
                        >
                          {book.title}
                        </Link>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusClass}`}
                        >
                          {statusLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#77758A] mt-0.5">
                        {book.classLevel} · {book.condition} Condition
                      </p>
                      <p className="mt-2 text-[15px] font-extrabold text-[#6025C7]">
                        {formatNaira(book.price)}
                      </p>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#E9E5F1]">
                    <Link
                      href={`/books/${book.id}`}
                      className="rounded-full bg-[#FAF9FF] border border-[#E9E5F1] px-2.5 py-1 text-[11px] font-semibold text-[#17152B] flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3 text-[#6025C7]" />
                      View
                    </Link>

                    {book.status !== "Available" && (
                      <button
                        type="button"
                        onClick={() => relistMyBook(book.id)}
                        className="rounded-full bg-[#F5F1FF] px-2.5 py-1 text-[11px] font-bold text-[#6025C7] flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Relist
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        router.push(`/exchange?offer=${book.id}`)
                      }
                      className="rounded-full bg-[#FAF9FF] border border-[#E9E5F1] px-2.5 py-1 text-[11px] font-semibold text-[#17152B] flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3 text-[#16A36A]" />
                      Exchange
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        updateMyBookStatus(book.id, "Ready to Reuse");
                      }}
                      className="rounded-full bg-[#FAF9FF] border border-[#E9E5F1] px-2.5 py-1 text-[11px] font-semibold text-[#17152B] flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3 text-[#EBA43B]" />
                      Ready to Reuse
                    </button>

                    <Link
                      href="/donations"
                      className="rounded-full bg-[#E9FBF0] px-2.5 py-1 text-[11px] font-bold text-[#16A36A] flex items-center gap-1"
                    >
                      <HeartHandshake className="w-3 h-3" />
                      Donate
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MobileShell>
  );
}

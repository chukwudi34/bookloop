"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bell,
  BookOpenCheck,
  BookUp,
  ClipboardList,
  GraduationCap,
  HeartHandshake,
  RefreshCw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
} from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { BookCard } from "@/components/books/BookCard";
import { SafeImage } from "@/components/common/SafeImage";
import {
  POPULAR_CLASSES,
  POPULAR_SEARCHES,
  SUBJECTS,
} from "@/data/mock/bookloop-data";
import { ASSETS } from "@/lib/assets";
import { useBookLoop } from "@/lib/store";
import type { ClassLevel, SubjectName } from "@/types";

export default function HomeDashboardPage() {
  const router = useRouter();
  const { user, books, notifications, cart } = useBookLoop();

  const [selectedClass, setSelectedClass] = useState<ClassLevel | "All">(
    "Primary 5"
  );
  const [selectedSubject, setSelectedSubject] = useState<SubjectName | "All">(
    "All"
  );
  const [searchText, setSearchText] = useState("");

  const unreadNotifs = notifications.filter((n) => !n.read).length;
  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0);
  const firstName = user.fullName.split(" ")[0] || "Chukwudi";

  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      if (book.status === "Sold") return false;
      if (selectedClass !== "All" && book.classLevel !== selectedClass) {
        return false;
      }
      if (selectedSubject !== "All" && book.subject !== selectedSubject) {
        return false;
      }
      return true;
    });
  }, [books, selectedClass, selectedSubject]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchText.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <MobileShell showBottomNav>
      <div className="px-4 pt-safe pb-4 space-y-5">
        {/* Top Greeting Header matching Screen 5 */}
        <header className="pt-3 flex items-center justify-between gap-3">
          <Link href="/profile" className="flex items-center gap-3 min-w-0">
            <SafeImage
              src={user.avatar}
              fallbackSrc={ASSETS.profiles.placeholder}
              alt={user.fullName}
              className="w-11 h-11 rounded-full object-cover border-2 border-[#EEE7FF] shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-[16px] font-extrabold text-[#17152B] truncate">
                Hello, {firstName} 👋
              </h1>
              <p className="text-xs text-[#77758A] truncate">
                Find, Buy or Sell Books
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/cart"
              aria-label="Open cart"
              className="relative w-10 h-10 rounded-full bg-white border border-[#E9E5F1] flex items-center justify-center text-[#17152B]"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#6025C7] text-white text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="relative w-10 h-10 rounded-full bg-white border border-[#E9E5F1] flex items-center justify-center text-[#17152B]"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifs > 0 && (
                <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#D94848] ring-2 ring-white" />
              )}
            </Link>
          </div>
        </header>

        {/* Purple Promotional Banner matching Screen 5 */}
        <Link
          href="/search"
          className="block rounded-2xl bg-gradient-to-br from-[#6025C7] via-[#531DAE] to-[#43158F] p-4 text-white shadow-[0_12px_28px_rgba(96,37,199,0.28)] relative overflow-hidden"
        >
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="max-w-[62%]">
              <h2 className="text-[19px] font-extrabold leading-tight">
                Recycle Books.
                <br />
                Save Money.
              </h2>
              <p className="mt-1.5 text-[11px] text-[#EEE7FF] font-medium">
                Save up to 60% on verified school textbooks
              </p>
            </div>
            <img
              src={ASSETS.banners.recycleBadge}
              alt="Recycle books illustration"
              className="w-20 h-20 object-contain shrink-0"
            />
          </div>
          <div className="pointer-events-none absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-white/10" />
        </Link>

        {/* Search Bar + Filter Shortcut */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#77758A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search for books..."
              className="w-full rounded-2xl bg-white border border-[#E9E5F1] pl-10 pr-4 py-3 text-xs font-medium text-[#17152B] placeholder:text-[#77758A] focus:outline-none focus:border-[#6025C7]"
            />
          </div>
          <Link
            href="/search?filter=1"
            aria-label="Filter books"
            className="w-11 h-11 rounded-2xl bg-white border border-[#E9E5F1] flex items-center justify-center text-[#6025C7] shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </Link>
        </form>

        {/* 3 Quick Action Cards matching Screen 5 */}
        <section aria-label="Quick actions" className="grid grid-cols-3 gap-2.5">
          <Link
            href="/sell"
            className="rounded-2xl bg-[#EAF2FF] border border-[#DCE8FF] py-3.5 px-2 flex flex-col items-center justify-center text-center gap-1.5 active:scale-[0.97] transition-transform"
          >
            <div className="w-9 h-9 rounded-xl bg-white/85 text-[#2563EB] flex items-center justify-center shadow-xs">
              <BookUp className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#17152B] leading-tight">
              Sell Books
            </span>
          </Link>

          <Link
            href="/search"
            className="rounded-2xl bg-[#FFF2E5] border border-[#FFE4CC] py-3.5 px-2 flex flex-col items-center justify-center text-center gap-1.5 active:scale-[0.97] transition-transform"
          >
            <div className="w-9 h-9 rounded-xl bg-white/85 text-[#EA580C] flex items-center justify-center shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#17152B] leading-tight">
              Buy Books
            </span>
          </Link>

          <Link
            href="/donations"
            className="rounded-2xl bg-[#E9FBF0] border border-[#D1F5DF] py-3.5 px-2 flex flex-col items-center justify-center text-center gap-1.5 active:scale-[0.97] transition-transform"
          >
            <div className="w-9 h-9 rounded-xl bg-white/85 text-[#16A36A] flex items-center justify-center shadow-xs">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-[#17152B] leading-tight">
              Donate
            </span>
          </Link>
        </section>

        {/* Community Shortcuts (School Booklists + Exchange + My Books) */}
        <section className="grid grid-cols-3 gap-2">
          <Link
            href="/booklists"
            className="rounded-xl bg-white border border-[#E9E5F1] px-2.5 py-2.5 flex items-center gap-2 text-[11px] font-bold text-[#17152B]"
          >
            <ClipboardList className="w-4 h-4 text-[#6025C7] shrink-0" />
            <span className="truncate">Booklists</span>
          </Link>
          <Link
            href="/exchange"
            className="rounded-xl bg-white border border-[#E9E5F1] px-2.5 py-2.5 flex items-center gap-2 text-[11px] font-bold text-[#17152B]"
          >
            <RefreshCw className="w-4 h-4 text-[#16A36A] shrink-0" />
            <span className="truncate">Exchange</span>
          </Link>
          <Link
            href="/library"
            className="rounded-xl bg-white border border-[#E9E5F1] px-2.5 py-2.5 flex items-center gap-2 text-[11px] font-bold text-[#17152B]"
          >
            <BookOpenCheck className="w-4 h-4 text-[#EBA43B] shrink-0" />
            <span className="truncate">My Books</span>
          </Link>
        </section>

        {/* Popular Classes matching Screen 5 */}
        <section>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-[15px] font-extrabold text-[#17152B]">
              Popular Classes
            </h2>
            <Link
              href="/search"
              className="text-xs font-bold text-[#6025C7] flex items-center gap-1"
            >
              See all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setSelectedClass("All")}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                selectedClass === "All"
                  ? "bg-[#6025C7] text-white"
                  : "bg-[#EEE7FF] text-[#43158F]"
              }`}
            >
              All
            </button>
            {POPULAR_CLASSES.map((cls) => {
              const active = selectedClass === cls;
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setSelectedClass(cls)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#6025C7] text-white"
                      : "bg-[#EEE7FF] text-[#43158F]"
                  }`}
                >
                  {cls}
                </button>
              );
            })}
          </div>
        </section>

        {/* Subject Selection Chips */}
        <section>
          <h2 className="text-[14px] font-extrabold text-[#17152B] mb-2">
            Subjects
          </h2>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setSelectedSubject("All")}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold ${
                selectedSubject === "All"
                  ? "border-[#6025C7] bg-[#F5F1FF] text-[#6025C7]"
                  : "border-[#E9E5F1] bg-white text-[#77758A]"
              }`}
            >
              All Subjects
            </button>
            {SUBJECTS.slice(0, 6).map((subj) => {
              const active = selectedSubject === subj;
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSelectedSubject(subj)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold ${
                    active
                      ? "border-[#6025C7] bg-[#F5F1FF] text-[#6025C7]"
                      : "border-[#E9E5F1] bg-white text-[#77758A]"
                  }`}
                >
                  {subj}
                </button>
              );
            })}
          </div>
        </section>

        {/* Available Books Grid */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-[15px] font-extrabold text-[#17152B]">
                Available Books
              </h2>
              <p className="text-[11px] text-[#77758A]">
                {filteredBooks.length} verified listings near {user.location}
              </p>
            </div>
            <Link
              href={`/search?class=${encodeURIComponent(selectedClass)}`}
              className="text-xs font-bold text-[#6025C7]"
            >
              Browse all
            </Link>
          </div>

          {filteredBooks.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {filteredBooks.map((book) => (
                <BookCard key={book.id} book={book} showSeller />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#E9E5F1] p-6 text-center">
              <p className="text-xs font-semibold text-[#17152B]">
                No books match {selectedClass} · {selectedSubject}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedClass("All");
                  setSelectedSubject("All");
                }}
                className="mt-2 text-xs font-bold text-[#6025C7]"
              >
                Reset filters
              </button>
            </div>
          )}
        </section>

        {/* Popular Searches */}
        <section className="pb-2">
          <h2 className="text-[14px] font-extrabold text-[#17152B] mb-2">
            Popular Searches
          </h2>
          <div className="flex flex-wrap gap-2">
            {POPULAR_SEARCHES.map((term) => (
              <Link
                key={term}
                href={`/search?q=${encodeURIComponent(term)}`}
                className="rounded-full bg-white border border-[#E9E5F1] px-3 py-1.5 text-[11px] font-medium text-[#77758A] hover:border-[#6025C7] hover:text-[#6025C7]"
              >
                {term}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </MobileShell>
  );
}

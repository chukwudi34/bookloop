"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  Clock,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { BookCard } from "@/components/books/BookCard";
import { BookGridSkeleton } from "@/components/common/LoadingSkeleton";
import { EmptyState } from "@/components/common/EmptyState";
import { BottomSheet } from "@/components/modals/BottomSheet";
import {
  CLASS_LEVELS,
  NIGERIAN_CITIES,
  NIGERIAN_SCHOOLS,
  POPULAR_SEARCHES,
  SUBJECTS,
} from "@/data/mock/bookloop-data";
import { useBookLoop } from "@/lib/store";
import type { BookCondition } from "@/types";

type QuickTab = "All" | "Used" | "New" | "Exchange" | "Donate";
type SortBy = "featured" | "price-asc" | "price-desc" | "rating";

function SearchDiscoveryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { books, recentSearches, addRecentSearch, clearRecentSearches } =
    useBookLoop();

  const initialQuery = searchParams.get("q") || "";
  const initialClass = searchParams.get("class") || "Primary 5";
  const openFilterOnLoad = searchParams.get("filter") === "1";

  const [query, setQuery] = useState(initialQuery);
  const [quickTab, setQuickTab] = useState<QuickTab>("All");
  const [classFilter, setClassFilter] = useState<string>(
    initialQuery ? "All" : initialClass
  );
  const [subjectFilter, setSubjectFilter] = useState<string>("All");
  const [schoolFilter, setSchoolFilter] = useState<string>("All");
  const [locationFilter, setLocationFilter] = useState<string>("All");
  const [conditionFilter, setConditionFilter] = useState<BookCondition | "All">(
    "All"
  );
  const [priceRange, setPriceRange] = useState<"all" | "free" | "under2500" | "2500plus">("all");
  const [sortBy, setSortBy] = useState<SortBy>("featured");
  const [filterOpen, setFilterOpen] = useState(openFilterOnLoad);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (initialQuery) {
      addRecentSearch(initialQuery);
    }
  }, [initialQuery, addRecentSearch]);

  const triggerBriefLoad = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 220);
  };

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return books
      .filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.subject.toLowerCase().includes(q) ||
          b.school.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [books, query]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = books.filter((book) => {
      if (book.status === "Sold") return false;
      if (q) {
        const matchesQuery =
          book.title.toLowerCase().includes(q) ||
          book.subject.toLowerCase().includes(q) ||
          book.classLevel.toLowerCase().includes(q) ||
          book.school.toLowerCase().includes(q) ||
          book.location.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }

      if (quickTab === "Used" && book.condition === "New") return false;
      if (quickTab === "New" && book.condition !== "New") return false;
      if (quickTab === "Exchange" && book.listingMode !== "Exchange")
        return false;
      if (quickTab === "Donate" && book.listingMode !== "Donate") return false;

      if (classFilter !== "All" && book.classLevel !== classFilter) return false;
      if (subjectFilter !== "All" && book.subject !== subjectFilter)
        return false;
      if (schoolFilter !== "All" && book.school !== schoolFilter) return false;
      if (locationFilter !== "All" && book.location !== locationFilter)
        return false;
      if (conditionFilter !== "All" && book.condition !== conditionFilter)
        return false;

      if (priceRange === "free" && book.price > 0) return false;
      if (priceRange === "under2500" && book.price >= 2500) return false;
      if (priceRange === "2500plus" && book.price < 2500) return false;

      return true;
    });

    if (sortBy === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc")
      return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === "rating")
      return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [
    books,
    query,
    quickTab,
    classFilter,
    subjectFilter,
    schoolFilter,
    locationFilter,
    conditionFilter,
    priceRange,
    sortBy,
  ]);

  const activeFilterCount = [
    classFilter !== "All",
    subjectFilter !== "All",
    schoolFilter !== "All",
    locationFilter !== "All",
    conditionFilter !== "All",
    priceRange !== "all",
  ].filter(Boolean).length;

  const resetAllFilters = () => {
    setQuery("");
    setQuickTab("All");
    setClassFilter("All");
    setSubjectFilter("All");
    setSchoolFilter("All");
    setLocationFilter("All");
    setConditionFilter("All");
    setPriceRange("all");
    setSortBy("featured");
  };

  const headline =
    classFilter !== "All"
      ? `${classFilter} Books`
      : query
      ? `Results for "${query}"`
      : "Browse Books";

  return (
    <MobileShell showBottomNav>
      <div className="px-4 pt-safe pb-4 space-y-4">
        {/* Top Bar matching Screen 6 */}
        <div className="pt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Back"
            className="w-9 h-9 rounded-full bg-white border border-[#E9E5F1] flex items-center justify-center text-[#17152B]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              aria-label="Open filters"
              className="relative w-9 h-9 rounded-full bg-[#EEE7FF] text-[#6025C7] flex items-center justify-center"
            >
              <SlidersHorizontal className="w-4 h-4" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#6025C7] text-white text-[10px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <Link
              href="/booklists"
              aria-label="School Booklists"
              className="w-9 h-9 rounded-full bg-white border border-[#E9E5F1] flex items-center justify-center text-[#17152B]"
            >
              <MoreHorizontal className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Title & Count matching Screen 6 */}
        <div>
          <h1 className="text-[22px] font-extrabold text-[#17152B] tracking-tight">
            {headline}
          </h1>
          <p className="text-xs text-[#77758A] mt-0.5">
            {results.length} {results.length === 1 ? "result" : "results"}
          </p>
        </div>

        {/* Search Input + Suggestions */}
        <div className="relative">
          <div className="relative">
            <Search className="w-4 h-4 text-[#77758A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && query.trim()) {
                  addRecentSearch(query);
                  triggerBriefLoad();
                }
              }}
              placeholder="Search title, class, subject or school..."
              className="w-full rounded-2xl bg-white border border-[#E9E5F1] pl-10 pr-10 py-3 text-xs font-medium text-[#17152B] focus:outline-none focus:border-[#6025C7]"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77758A] p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {query.trim().length > 0 && suggestions.length > 0 && (
            <div className="mt-1.5 rounded-2xl bg-white border border-[#E9E5F1] p-2 shadow-sm space-y-1">
              <p className="px-2 pt-1 text-[10px] font-bold uppercase tracking-wider text-[#77758A]">
                Suggestions
              </p>
              {suggestions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setQuery(s.title);
                    addRecentSearch(s.title);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-xl hover:bg-[#F5F1FF] text-xs font-medium text-[#17152B] flex items-center justify-between"
                >
                  <span className="truncate">{s.title}</span>
                  <span className="text-[10px] text-[#6025C7] font-bold ml-2 shrink-0">
                    {s.classLevel}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Filter Chips matching Screen 6: All, Used, New, Exchange, Donate */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(["All", "Used", "New", "Exchange", "Donate"] as QuickTab[]).map(
            (tab) => {
              const active = quickTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setQuickTab(tab);
                    triggerBriefLoad();
                  }}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#6025C7] text-white"
                      : "bg-[#EEE7FF]/80 text-[#43158F]"
                  }`}
                >
                  {tab}
                </button>
              );
            }
          )}
        </div>

        {/* Recent & Popular Searches when empty query */}
        {!query && recentSearches.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#77758A] flex items-center gap-1">
                <Clock className="w-3 h-3" /> Recent Searches
              </span>
              <button
                type="button"
                onClick={clearRecentSearches}
                className="text-[11px] font-semibold text-[#6025C7]"
              >
                Clear
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {recentSearches.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setClassFilter("All");
                    setQuery(item);
                  }}
                  className="rounded-full bg-white border border-[#E9E5F1] px-3 py-1 text-[11px] font-medium text-[#17152B]"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results Grid / Loading / Empty State */}
        {isLoading ? (
          <BookGridSkeleton count={4} />
        ) : results.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {results.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Sparkles className="w-6 h-6" />}
            title="No matching textbooks found"
            description="Try clearing a filter or searching for another class like Primary 5 or JSS 1."
            action={
              <button
                type="button"
                onClick={resetAllFilters}
                className="rounded-full bg-[#6025C7] px-5 py-2.5 text-xs font-bold text-white"
              >
                Reset All Filters
              </button>
            }
          />
        )}

        {/* Popular Searches footer */}
        <div className="pt-2">
          <p className="text-[11px] font-bold text-[#77758A] mb-2">
            Popular Searches
          </p>
          <div className="flex flex-wrap gap-1.5">
            {POPULAR_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setClassFilter("All");
                  setQuery(term);
                  addRecentSearch(term);
                }}
                className="rounded-full bg-[#F5F1FF] px-3 py-1 text-[11px] font-semibold text-[#43158F]"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter & Sort Bottom Sheet Modal */}
      <BottomSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter & Sort Textbooks"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#17152B] mb-2">
              Sort By
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "featured", label: "Featured" },
                { id: "price-asc", label: "Price: Low to High" },
                { id: "price-desc", label: "Price: High to Low" },
                { id: "rating", label: "Highest Rated" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id as SortBy)}
                  className={`rounded-xl border py-2 px-3 text-xs font-semibold ${
                    sortBy === opt.id
                      ? "border-[#6025C7] bg-[#F5F1FF] text-[#6025C7]"
                      : "border-[#E9E5F1] text-[#77758A]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#17152B] mb-1.5">
                Class
              </label>
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E9E5F1] bg-[#FAF9FF] px-3 py-2.5 text-xs font-semibold text-[#17152B]"
              >
                <option value="All">All Classes</option>
                {CLASS_LEVELS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#17152B] mb-1.5">
                Subject
              </label>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E9E5F1] bg-[#FAF9FF] px-3 py-2.5 text-xs font-semibold text-[#17152B]"
              >
                <option value="All">All Subjects</option>
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#17152B] mb-1.5">
                School
              </label>
              <select
                value={schoolFilter}
                onChange={(e) => setSchoolFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E9E5F1] bg-[#FAF9FF] px-3 py-2.5 text-xs font-semibold text-[#17152B]"
              >
                <option value="All">All Schools</option>
                {NIGERIAN_SCHOOLS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#17152B] mb-1.5">
                Location
              </label>
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="w-full rounded-xl border border-[#E9E5F1] bg-[#FAF9FF] px-3 py-2.5 text-xs font-semibold text-[#17152B]"
              >
                <option value="All">All Cities</option>
                {NIGERIAN_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#17152B] mb-1.5">
              Price Range
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: "all", label: "Any" },
                { id: "free", label: "Free" },
                { id: "under2500", label: "< ₦2,500" },
                { id: "2500plus", label: "₦2,500+" },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() =>
                    setPriceRange(
                      p.id as "all" | "free" | "under2500" | "2500plus"
                    )
                  }
                  className={`rounded-xl border py-2 text-[11px] font-semibold ${
                    priceRange === p.id
                      ? "border-[#6025C7] bg-[#F5F1FF] text-[#6025C7]"
                      : "border-[#E9E5F1] text-[#77758A]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#17152B] mb-1.5">
              Condition
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(["All", "New", "Like New", "Good", "Used", "Fair"] as const).map(
                (cond) => (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => setConditionFilter(cond)}
                    className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                      conditionFilter === cond
                        ? "border-[#6025C7] bg-[#6025C7] text-white"
                        : "border-[#E9E5F1] text-[#77758A]"
                    }`}
                  >
                    {cond}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="pt-2 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                resetAllFilters();
                setFilterOpen(false);
              }}
              className="rounded-full border border-[#E9E5F1] py-3 text-xs font-bold text-[#17152B]"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setFilterOpen(false)}
              className="rounded-full bg-[#6025C7] py-3 text-xs font-bold text-white"
            >
              Show {results.length} Books
            </button>
          </div>
        </div>
      </BottomSheet>
    </MobileShell>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <MobileShell showBottomNav>
          <div className="p-4 pt-8">
            <BookGridSkeleton count={6} />
          </div>
        </MobileShell>
      }
    >
      <SearchDiscoveryContent />
    </Suspense>
  );
}

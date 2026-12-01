"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, ClipboardList, ShoppingBag } from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { HeaderBar } from "@/components/common/HeaderBar";
import {
  ACADEMIC_SESSIONS,
  CLASS_LEVELS,
  NIGERIAN_SCHOOLS,
  SCHOOL_BOOKLISTS,
} from "@/data/mock/bookloop-data";
import { useBookLoop } from "@/lib/store";
import { formatNaira } from "@/lib/format";
import type { ClassLevel } from "@/types";

export default function SchoolBooklistsPage() {
  const { books, addToCart, showToast } = useBookLoop();

  const [school, setSchool] = useState<string>(NIGERIAN_SCHOOLS[0]);
  const [session, setSession] = useState<string>(ACADEMIC_SESSIONS[0]);
  const [classLevel, setClassLevel] = useState<ClassLevel>("Primary 5");
  const [ownedIds, setOwnedIds] = useState<string[]>(["bl-5"]);

  const items = useMemo(() => {
    const exact = SCHOOL_BOOKLISTS.filter(
      (i) => i.school === school && i.requiredByClass === classLevel
    );
    if (exact.length > 0) return exact;
    return SCHOOL_BOOKLISTS.filter((i) => i.requiredByClass === classLevel);
  }, [school, classLevel]);

  const matchedAvailable = items
    .map((item) => {
      const usedBook = item.matchedUsedBookId
        ? books.find((b) => b.id === item.matchedUsedBookId)
        : undefined;
      const isOwned = ownedIds.includes(item.id);
      return { item, usedBook, isOwned };
    });

  const addableBooks = matchedAvailable.filter(
    (entry) => entry.usedBook && !entry.isOwned
  );

  const totalNewCost = matchedAvailable
    .filter((e) => !e.isOwned)
    .reduce((s, e) => s + e.item.newPrice, 0);

  const totalUsedSavings = addableBooks.reduce(
    (s, e) => s + (e.item.newPrice - (e.usedBook?.price ?? e.item.newPrice)),
    0
  );

  const toggleOwned = (id: string) => {
    setOwnedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAddAllToCart = () => {
    if (addableBooks.length === 0) {
      showToast("No unowned used books available to add", "info");
      return;
    }
    addableBooks.forEach((entry) => {
      if (entry.usedBook) addToCart(entry.usedBook.id, 1);
    });
    showToast(`Added ${addableBooks.length} booklist textbooks to Cart!`);
  };

  return (
    <MobileShell showBottomNav>
      <HeaderBar title="School Booklists" backHref="/home" showCart />

      <div className="px-4 pt-3 pb-6 space-y-4">
        {/* Selectors */}
        <div className="rounded-2xl bg-white border border-[#E9E5F1] p-4 space-y-3">
          <div>
            <label className="block text-[11px] font-bold text-[#77758A] mb-1">
              Select School
            </label>
            <select
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="w-full rounded-xl bg-[#FAF9FF] border border-[#E9E5F1] px-3 py-2.5 text-xs font-bold text-[#17152B]"
            >
              {NIGERIAN_SCHOOLS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-[#77758A] mb-1">
                Session
              </label>
              <select
                value={session}
                onChange={(e) => setSession(e.target.value)}
                className="w-full rounded-xl bg-[#FAF9FF] border border-[#E9E5F1] px-3 py-2.5 text-xs font-bold text-[#17152B]"
              >
                {ACADEMIC_SESSIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#77758A] mb-1">
                Class
              </label>
              <select
                value={classLevel}
                onChange={(e) => setClassLevel(e.target.value as ClassLevel)}
                className="w-full rounded-xl bg-[#FAF9FF] border border-[#E9E5F1] px-3 py-2.5 text-xs font-bold text-[#17152B]"
              >
                {CLASS_LEVELS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Savings Summary Card */}
        <div className="rounded-2xl bg-gradient-to-r from-[#6025C7] to-[#43158F] p-4 text-white flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-[#EEE7FF]">
              Estimated Used Book Savings
            </p>
            <p className="text-xl font-extrabold">
              {formatNaira(totalUsedSavings)} saved
            </p>
            <p className="text-[11px] text-[#EEE7FF]/90">
              vs {formatNaira(totalNewCost)} brand new
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddAllToCart}
            className="rounded-full bg-white text-[#6025C7] px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add All ({addableBooks.length})
          </button>
        </div>

        {/* Required Textbooks List */}
        {matchedAvailable.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E9E5F1] p-6 text-center space-y-2">
            <ClipboardList className="w-7 h-7 text-[#6025C7] mx-auto" />
            <p className="text-sm font-bold text-[#17152B]">
              No booklist uploaded yet for {classLevel}
            </p>
            <p className="text-xs text-[#77758A]">
              Try selecting Primary 5, JSS 1, or JSS 2 to compare matched books.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {matchedAvailable.map(({ item, usedBook, isOwned }) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white border border-[#E9E5F1] p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#17152B]">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-[#77758A]">
                      {item.subject} · New Bookstore Price:{" "}
                      {formatNaira(item.newPrice)}
                    </p>
                  </div>

                  {isOwned ? (
                    <span className="shrink-0 rounded-full bg-[#EEE7FF] text-[#6025C7] px-2.5 py-0.5 text-[10px] font-bold">
                      Already Owned
                    </span>
                  ) : usedBook ? (
                    <span className="shrink-0 rounded-full bg-[#DCFCE7] text-[#16A36A] px-2.5 py-0.5 text-[10px] font-bold">
                      Used Match
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-[#FEF3C7] text-[#EBA43B] px-2.5 py-0.5 text-[10px] font-bold">
                      Unavailable Used
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E9E5F1]">
                  <button
                    type="button"
                    onClick={() => toggleOwned(item.id)}
                    className="text-xs font-semibold text-[#77758A] flex items-center gap-1.5"
                  >
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center ${
                        isOwned
                          ? "bg-[#6025C7] border-[#6025C7] text-white"
                          : "border-[#D9D2EB]"
                      }`}
                    >
                      {isOwned && <Check className="w-3 h-3" />}
                    </span>
                    Already Own
                  </button>

                  {!isOwned && usedBook ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-[#6025C7]">
                        {formatNaira(usedBook.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => addToCart(usedBook.id, 1)}
                        className="rounded-full bg-[#6025C7] text-white px-3 py-1.5 text-[11px] font-bold"
                      >
                        Add to Cart
                      </button>
                    </div>
                  ) : !isOwned ? (
                    <Link
                      href={`/search?q=${encodeURIComponent(item.subject)}`}
                      className="text-xs font-bold text-[#6025C7]"
                    >
                      Notify / Search →
                    </Link>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MobileShell>
  );
}

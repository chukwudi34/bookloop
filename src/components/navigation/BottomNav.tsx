"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MessageSquare, Plus, Search, User } from "lucide-react";
import { useBookLoop } from "@/lib/store";
import { cn } from "@/lib/format";

export function BottomNav() {
  const pathname = usePathname();
  const { conversations } = useBookLoop();

  const unreadMessages = conversations.reduce(
    (sum, conv) => sum + conv.unreadCount,
    0
  );

  const isHome = pathname === "/home";
  const isSearch =
    pathname.startsWith("/search") || pathname.startsWith("/books");
  const isMessages = pathname.startsWith("/messages");
  const isProfile =
    pathname.startsWith("/profile") ||
    pathname.startsWith("/library") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/wishlist") ||
    pathname.startsWith("/orders");

  return (
    <nav
      aria-label="Primary bottom navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-[430px] bg-white/95 backdrop-blur-md border-t border-[#E9E5F1] px-3 pt-2 pb-safe shadow-[0_-6px_24px_rgba(23,21,43,0.05)]"
    >
      <div className="grid grid-cols-5 items-center h-14">
        <Link
          href="/home"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 py-1 transition-colors",
            isHome ? "text-[#6025C7]" : "text-[#77758A]"
          )}
        >
          <Home
            className={cn("w-5 h-5", isHome && "fill-[#6025C7]/15 stroke-[2.4]")}
          />
          <span className="text-[11px] font-semibold">Home</span>
        </Link>

        <Link
          href="/search"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 py-1 transition-colors",
            isSearch ? "text-[#6025C7]" : "text-[#77758A]"
          )}
        >
          <Search className={cn("w-5 h-5", isSearch && "stroke-[2.5]")} />
          <span className="text-[11px] font-semibold">Search</span>
        </Link>

        <div className="flex items-center justify-center">
          <Link
            href="/sell"
            aria-label="Sell a book"
            className="-mt-4 w-13 h-13 rounded-full bg-gradient-to-br from-[#6025C7] to-[#43158F] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(96,37,199,0.38)] ring-4 ring-white active:scale-95 transition-transform"
          >
            <Plus className="w-6 h-6 stroke-[2.6]" />
          </Link>
        </div>

        <Link
          href="/messages"
          className={cn(
            "relative flex flex-col items-center justify-center gap-0.5 py-1 transition-colors",
            isMessages ? "text-[#6025C7]" : "text-[#77758A]"
          )}
        >
          <div className="relative">
            <MessageSquare
              className={cn(
                "w-5 h-5",
                isMessages && "fill-[#6025C7]/15 stroke-[2.4]"
              )}
            />
            {unreadMessages > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#D94848] text-white text-[10px] font-bold flex items-center justify-center leading-none">
                {unreadMessages}
              </span>
            )}
          </div>
          <span className="text-[11px] font-semibold">Messages</span>
        </Link>

        <Link
          href="/profile"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 py-1 transition-colors",
            isProfile ? "text-[#6025C7]" : "text-[#77758A]"
          )}
        >
          <User
            className={cn(
              "w-5 h-5",
              isProfile && "fill-[#6025C7]/15 stroke-[2.4]"
            )}
          />
          <span className="text-[11px] font-semibold">Profile</span>
        </Link>
      </div>
    </nav>
  );
}

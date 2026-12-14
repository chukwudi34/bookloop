"use client";

import React from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { HeaderBar } from "@/components/common/HeaderBar";
import { EmptyState } from "@/components/common/EmptyState";
import { SafeImage } from "@/components/common/SafeImage";
import { ASSETS } from "@/lib/assets";
import { useBookLoop } from "@/lib/store";

export default function MessagesListPage() {
  const { conversations, getSeller, getBookById } = useBookLoop();

  return (
    <MobileShell showBottomNav>
      <HeaderBar title="Messages" showBack={false} />

      <div className="px-4 pt-3 pb-6 space-y-2.5">
        {conversations.length === 0 ? (
          <EmptyState
            icon={<MessageSquare className="w-6 h-6" />}
            title="No messages yet"
            description="Tap Chat on any textbook listing to ask a parent about condition or pickup."
          />
        ) : (
          conversations.map((conv) => {
            const seller = getSeller(conv.sellerId);
            const book = getBookById(conv.bookId);
            const lastMsg = conv.messages[conv.messages.length - 1];

            return (
              <Link
                key={conv.id}
                href={`/messages/${conv.id}`}
                className="rounded-2xl bg-white border border-[#E9E5F1] p-3.5 flex items-center gap-3 hover:border-[#6025C7]/40 transition-colors"
              >
                <div className="relative shrink-0">
                  <SafeImage
                    src={seller.avatar}
                    fallbackSrc={ASSETS.profiles.placeholder}
                    alt={seller.name}
                    className="w-12 h-12 rounded-full object-cover border border-[#E9E5F1]"
                  />
                  {conv.unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D94848] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-[#17152B] truncate">
                      {seller.name}
                    </h2>
                    <span className="text-[10px] font-medium text-[#77758A] shrink-0">
                      {conv.lastMessageAt}
                    </span>
                  </div>
                  {book && (
                    <p className="text-[11px] font-semibold text-[#6025C7] truncate">
                      Re: {book.title}
                    </p>
                  )}
                  <p className="mt-0.5 text-xs text-[#77758A] truncate">
                    {lastMsg?.text}
                  </p>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </MobileShell>
  );
}

"use client";

import React, { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  Paperclip,
  Send,
  ShieldCheck,
} from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { SafeImage } from "@/components/common/SafeImage";
import { useBookLoop } from "@/lib/store";
import { formatNaira } from "@/lib/format";
import { ASSETS } from "@/lib/assets";

function ChatDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const {
    conversations,
    getSeller,
    getBookById,
    sendMessage,
    markConversationRead,
    showToast,
  } = useBookLoop();

  const conv = conversations.find((c) => c.id === id);
  const [text, setText] = useState("");

  useEffect(() => {
    if (conv && conv.unreadCount > 0) {
      markConversationRead(conv.id);
    }
  }, [conv, markConversationRead]);

  if (!conv) {
    return (
      <MobileShell>
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <p className="text-sm font-bold text-[#17152B]">
            Conversation not found
          </p>
          <Link
            href="/messages"
            className="mt-3 rounded-full bg-[#6025C7] px-5 py-2.5 text-xs font-bold text-white"
          >
            Back to Messages
          </Link>
        </div>
      </MobileShell>
    );
  }

  const seller = getSeller(conv.sellerId);
  const book = getBookById(conv.bookId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMessage(conv.id, text);
    setText("");
  };

  const handleAttachment = () => {
    sendMessage(
      conv.id,
      "Shared pickup schedule: Greenwood Primary School Gate at 2:30 PM."
    );
    showToast("Pickup location card sent", "info");
  };

  return (
    <MobileShell bgClass="bg-[#FAF9FF]">
      {/* Chat Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-[#E9E5F1] px-4 pt-safe pb-3">
        <div className="pt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Back"
            className="w-9 h-9 rounded-full bg-[#FAF9FF] border border-[#E9E5F1] flex items-center justify-center text-[#17152B] shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <SafeImage
            src={seller.avatar}
            fallbackSrc={ASSETS.profiles.placeholder}
            alt={seller.name}
            className="w-10 h-10 rounded-full object-cover border border-[#E9E5F1] shrink-0"
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <h1 className="text-sm font-extrabold text-[#17152B] truncate">
                {seller.name}
              </h1>
              {seller.verified && (
                <ShieldCheck className="w-3.5 h-3.5 text-[#16A36A] shrink-0" />
              )}
            </div>
            <p className="text-[11px] text-[#77758A] truncate">
              {seller.school} · {seller.location}
            </p>
          </div>
        </div>

        {/* Related Book Preview */}
        {book && (
          <Link
            href={`/books/${book.id}`}
            className="mt-3 rounded-2xl bg-[#F5F1FF] border border-[#E9E5F1] p-2.5 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <SafeImage
                src={book.coverImage}
                fallbackSrc={ASSETS.books.placeholder}
                alt={book.title}
                className="w-10 h-10 rounded-lg object-cover shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#17152B] truncate">
                  {book.title}
                </p>
                <p className="text-[11px] font-extrabold text-[#6025C7]">
                  {formatNaira(book.price)} · {book.condition}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#6025C7] shrink-0">
              View
            </span>
          </Link>
        )}
      </header>

      {/* Message Thread */}
      <div className="flex-1 px-4 py-4 space-y-3 overflow-y-auto pb-24">
        {conv.messages.map((msg) => {
          const isMe = msg.sender === "me";
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs ${
                  isMe
                    ? "bg-[#6025C7] text-white rounded-br-sm"
                    : "bg-white text-[#17152B] border border-[#E9E5F1] rounded-bl-sm"
                }`}
              >
                {msg.offerAmount && (
                  <p className="text-[10px] font-extrabold uppercase tracking-wider mb-1 text-[#86EFAC]">
                    Offer: {formatNaira(msg.offerAmount)}
                  </p>
                )}
                <p>{msg.text}</p>
              </div>
              <span className="mt-1 text-[10px] text-[#77758A] px-1">
                {msg.timestamp}
              </span>
            </div>
          );
        })}
      </div>

      {/* Message Input Bar */}
      <form
        onSubmit={handleSend}
        className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-[430px] bg-white border-t border-[#E9E5F1] px-3 pt-2.5 pb-safe flex items-center gap-2"
      >
        <button
          type="button"
          onClick={handleAttachment}
          aria-label="Send pickup schedule"
          className="w-10 h-10 rounded-full bg-[#F5F1FF] text-[#6025C7] flex items-center justify-center shrink-0"
        >
          <Paperclip className="w-4 h-4" />
        </button>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message seller..."
          className="flex-1 rounded-full bg-[#FAF9FF] border border-[#E9E5F1] px-4 py-2.5 text-xs text-[#17152B] focus:outline-none focus:border-[#6025C7]"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="w-10 h-10 rounded-full bg-[#6025C7] text-white flex items-center justify-center shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </MobileShell>
  );
}

export default function ChatDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <MobileShell bgClass="bg-[#FAF9FF]">
          <div className="p-4 pt-8 text-xs text-[#77758A]">
            Loading chat...
          </div>
        </MobileShell>
      }
    >
      <ChatDetailContent params={params} />
    </Suspense>
  );
}

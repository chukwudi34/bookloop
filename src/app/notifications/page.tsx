"use client";

import React from "react";
import Link from "next/link";
import {
  Bell,
  BookOpen,
  Heart,
  MessageSquare,
  Package,
  RefreshCw,
  Tag,
} from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { HeaderBar } from "@/components/common/HeaderBar";
import { useBookLoop } from "@/lib/store";

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useBookLoop();

  const iconFor = (cat: string) => {
    switch (cat) {
      case "message":
        return <MessageSquare className="w-4 h-4 text-[#6025C7]" />;
      case "offer":
        return <Tag className="w-4 h-4 text-[#EBA43B]" />;
      case "wishlist":
        return <Heart className="w-4 h-4 text-[#D94848]" />;
      case "order":
        return <Package className="w-4 h-4 text-[#16A36A]" />;
      case "exchange":
        return <RefreshCw className="w-4 h-4 text-[#6025C7]" />;
      default:
        return <BookOpen className="w-4 h-4 text-[#6025C7]" />;
    }
  };

  return (
    <MobileShell showBottomNav>
      <HeaderBar
        title="Notifications"
        backHref="/home"
        rightSlot={
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="text-xs font-bold text-[#6025C7]"
          >
            Mark all read
          </button>
        }
      />

      <div className="px-4 pt-3 pb-6 space-y-2.5">
        {notifications.map((n) => (
          <Link
            key={n.id}
            href={n.href}
            onClick={() => markNotificationRead(n.id)}
            className={`rounded-2xl border p-3.5 flex items-start gap-3 transition-colors ${
              n.read
                ? "bg-white border-[#E9E5F1]"
                : "bg-[#F5F1FF] border-[#6025C7]/30"
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-white border border-[#E9E5F1] flex items-center justify-center shrink-0">
              {iconFor(n.category)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#17152B] truncate">
                  {n.title}
                </p>
                <span className="text-[10px] text-[#77758A] shrink-0">
                  {n.timeAgo}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#77758A] leading-relaxed">
                {n.body}
              </p>
            </div>
            {!n.read && (
              <span className="w-2 h-2 rounded-full bg-[#6025C7] mt-1.5 shrink-0" />
            )}
          </Link>
        ))}

        {notifications.length === 0 && (
          <div className="py-12 text-center text-xs text-[#77758A]">
            <Bell className="w-8 h-8 mx-auto mb-2 text-[#6025C7]" />
            You&apos;re all caught up!
          </div>
        )}
      </div>
    </MobileShell>
  );
}

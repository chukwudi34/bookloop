"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { HeaderBar } from "@/components/common/HeaderBar";
import { useBookLoop } from "@/lib/store";

export default function SettingsPage() {
  const { notificationPrefs, updateNotificationPrefs, resetDemoState } =
    useBookLoop();

  const toggles = [
    {
      key: "messages" as const,
      label: "New Messages",
      desc: "Alerts when a parent replies to your book chat",
    },
    {
      key: "offers" as const,
      label: "Price & Exchange Offers",
      desc: "Updates on swap proposals and buyer offers",
    },
    {
      key: "orders" as const,
      label: "Order & Pickup Status",
      desc: "Confirmations and pickup reminders",
    },
    {
      key: "wishlistMatches" as const,
      label: "Wishlist Matches",
      desc: "Notify when a saved textbook is listed nearby",
    },
    {
      key: "reuseReminders" as const,
      label: "Term Reuse Reminders",
      desc: "End-of-term prompt to relist completed books",
    },
  ];

  return (
    <MobileShell showBottomNav>
      <HeaderBar title="Settings" backHref="/profile" />

      <div className="px-4 pt-3 pb-6 space-y-4">
        <section className="rounded-3xl bg-white border border-[#E9E5F1] p-4 space-y-3">
          <h2 className="text-sm font-extrabold text-[#17152B]">
            Notification Preferences
          </h2>

          <div className="divide-y divide-[#E9E5F1]">
            {toggles.map((item) => {
              const enabled = notificationPrefs[item.key];
              return (
                <div
                  key={item.key}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold text-[#17152B]">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-[#77758A]">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() =>
                      updateNotificationPrefs({ [item.key]: !enabled })
                    }
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                      enabled ? "bg-[#6025C7]" : "bg-[#E9E5F1]"
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        enabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl bg-white border border-[#E9E5F1] p-4 space-y-2.5">
          <h2 className="text-sm font-extrabold text-[#17152B]">
            Demonstration Data
          </h2>
          <p className="text-xs text-[#77758A]">
            All sample listings, Naira prices, and wallet balances are local
            mock demonstration data stored in your browser.
          </p>
          <button
            type="button"
            onClick={resetDemoState}
            className="w-full rounded-full border border-[#E9E5F1] bg-[#FAF9FF] py-3 text-xs font-bold text-[#6025C7] flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        </section>
      </div>
    </MobileShell>
  );
}

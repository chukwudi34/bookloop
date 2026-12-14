"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PackageCheck } from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { HeaderBar } from "@/components/common/HeaderBar";
import { EmptyState } from "@/components/common/EmptyState";
import { BottomSheet } from "@/components/modals/BottomSheet";
import { SafeImage } from "@/components/common/SafeImage";
import { useBookLoop } from "@/lib/store";
import { formatNaira } from "@/lib/format";
import { ASSETS } from "@/lib/assets";
import type { OrderRecord } from "@/types";

export default function OrdersPage() {
  const { orders, confirmBookReceived, showToast } = useBookLoop();
  const [confirmOrder, setConfirmOrder] = useState<OrderRecord | null>(null);
  const [code, setCode] = useState(["", "", "", ""]);
  const [busy, setBusy] = useState(false);

  const openConfirm = (order: OrderRecord) => {
    setCode(["", "", "", ""]);
    setConfirmOrder(order);
  };

  const submitCode = async () => {
    if (!confirmOrder) return;

    const value = code.join("");

    if (value.length !== 4) {
      showToast("Enter the 4-digit handover code", "error");
      return;
    }

    setBusy(true);

    try {
      const confirmed = await confirmBookReceived(confirmOrder.id, value);

      if (confirmed) {
        setConfirmOrder(null);
        setCode(["", "", "", ""]);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <MobileShell showBottomNav>
      <HeaderBar title="My Orders" backHref="/profile" />

      <div className="px-4 pt-3 pb-6 space-y-3">
        {orders.length === 0 ? (
          <EmptyState
            icon={<PackageCheck className="w-6 h-6" />}
            title="No orders yet"
            description="Orders placed from your cart will appear here with pickup tracking."
            action={
              <Link
                href="/search"
                className="rounded-full bg-[#6025C7] px-5 py-2.5 text-xs font-bold text-white"
              >
                Browse Textbooks
              </Link>
            }
          />
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl bg-white border border-[#E9E5F1] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-extrabold text-[#17152B]">
                    Order #{order.reference}
                  </p>
                  <p className="text-[11px] text-[#77758A]">
                    {order.createdAt} · {order.deliveryAddress}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {order.received && (
                    <span className="rounded-full bg-[#EEE7FF] px-2.5 py-1 text-[10px] font-bold text-[#6025C7]">
                      Received
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                      order.status === "Success"
                        ? "bg-[#DCFCE7] text-[#16A36A]"
                        : order.status === "Pending"
                        ? "bg-[#FEF3C7] text-[#EBA43B]"
                        : "bg-[#FEE2E2] text-[#D94848]"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                {order.items.map((item) => (
                  <div
                    key={item.bookId}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <SafeImage
                        src={item.coverImage}
                        fallbackSrc={ASSETS.books.placeholder}
                        alt={item.title}
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
                      <span className="font-semibold text-[#17152B] truncate">
                        {item.title} ×{item.quantity}
                      </span>
                    </div>
                    <span className="font-bold text-[#6025C7]">
                      {formatNaira(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-[#E9E5F1] flex items-center justify-between text-xs">
                <span className="font-bold text-[#17152B]">
                  Total: {formatNaira(order.total)}
                </span>
                <Link
                  href={`/orders/confirmation?id=${order.id}`}
                  className="font-bold text-[#6025C7]"
                >
                  View Receipt →
                </Link>
              </div>

              {order.status === "Success" &&
                !order.received &&
                order.deliveryCodeIssued && (
                  <button
                    type="button"
                    onClick={() => openConfirm(order)}
                    className="w-full rounded-full bg-[#6025C7] py-2.5 text-xs font-bold text-white"
                  >
                    Confirm Received
                  </button>
                )}
            </div>
          ))
        )}
      </div>

      <BottomSheet
        open={confirmOrder !== null}
        onClose={() => setConfirmOrder(null)}
        title="Confirm Book Received"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#77758A] leading-relaxed">
            Ask the seller for the 4-digit handover code they received by email
            when you paid. Entering it confirms the books are in your hands and
            releases the seller&rsquo;s payout.
          </p>

          {confirmOrder && (
            <p className="text-xs font-bold text-[#17152B]">
              Order #{confirmOrder.reference}
            </p>
          )}

          <div className="grid grid-cols-4 gap-3">
            {code.map((digit, i) => (
              <input
                key={i}
                inputMode="numeric"
                aria-label={`Handover digit ${i + 1}`}
                maxLength={1}
                value={digit}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "").slice(-1);
                  const next = [...code];
                  next[i] = value;
                  setCode(next);

                  if (value) {
                    const inputs = e.currentTarget.parentElement?.querySelectorAll("input");
                    inputs?.[i + 1]?.focus();
                  }
                }}
                className="h-14 rounded-2xl border border-[#E9E5F1] bg-[#FAF9FF] text-center text-xl font-extrabold text-[#17152B] focus:border-[#6025C7] focus:outline-none"
              />
            ))}
          </div>

          <button
            type="button"
            onClick={submitCode}
            disabled={busy}
            className="w-full rounded-full bg-[#6025C7] py-3.5 text-sm font-bold text-white disabled:opacity-60"
          >
            {busy ? "Confirming..." : "Confirm Receipt"}
          </button>
        </div>
      </BottomSheet>
    </MobileShell>
  );
}

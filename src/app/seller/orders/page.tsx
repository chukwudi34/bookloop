"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, Copy, Mail, PackageCheck, Store } from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { HeaderBar } from "@/components/common/HeaderBar";
import { EmptyState } from "@/components/common/EmptyState";
import {
  API_CONFIGURED,
  ApiError,
  DEMO_DATA_ENABLED,
  api,
  getToken,
  type ApiSellerEarnings,
  type ApiSellerOrder,
} from "@/lib/api";
import { useBookLoop } from "@/lib/store";

// Payout amounts must always read as money, never as "Free".
function naira(kobo: number): string {
  return `\u20a6${Math.round(kobo / 100).toLocaleString("en-NG")}`;
}

function statusCopy(order: ApiSellerOrder): { label: string; className: string } {
  if (order.delivered_at) {
    return { label: "Delivered", className: "bg-[#DCFCE7] text-[#16A36A]" };
  }
  if (order.paid_at) {
    return { label: "Awaiting handover", className: "bg-[#FEF3C7] text-[#EBA43B]" };
  }
  return { label: "Awaiting payment", className: "bg-[#F3F1F8] text-[#77758A]" };
}

export default function SellerOrdersPage() {
  const { showToast } = useBookLoop();
  const [orders, setOrders] = useState<ApiSellerOrder[]>([]);
  const [earnings, setEarnings] = useState<ApiSellerEarnings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resending, setResending] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!API_CONFIGURED || DEMO_DATA_ENABLED || !getToken()) {
      setLoading(false);
      return;
    }

    try {
      const [ordersResponse, earningsResponse] = await Promise.all([
        api.seller.orders(),
        api.seller.earnings(),
      ]);
      setOrders(ordersResponse.data);
      setEarnings(earningsResponse.data);
      setError(null);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Could not load your seller orders."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void load();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [load]);

  const copyCode = async (order: ApiSellerOrder) => {
    if (!order.delivery_code) return;

    try {
      await navigator.clipboard.writeText(order.delivery_code);
      setCopied(String(order.id));
      showToast("Handover code copied");
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      showToast("Could not copy the code", "error");
    }
  };

  const resendCode = async (order: ApiSellerOrder) => {
    setResending(String(order.id));

    try {
      await api.seller.resendHandoverCode(String(order.id));
      showToast("Handover code re-sent to your email");
    } catch (caught) {
      showToast(
        caught instanceof ApiError
          ? caught.message
          : "Could not resend the code",
        "error"
      );
    } finally {
      setResending(null);
    }
  };

  return (
    <MobileShell showBottomNav>
      <HeaderBar title="Seller Orders" backHref="/profile" />

      <div className="px-4 pt-3 pb-6 space-y-3">
        {!loading && !error && earnings && (
          <section className="rounded-2xl bg-[#6025C7] p-4 text-white space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#E4D8FF]">
                  Total earned
                </p>
                <p className="text-2xl font-extrabold">
                  {naira(earnings.earned_kobo)}
                </p>
              </div>
              <Store className="w-5 h-5 text-[#E4D8FF]" />
            </div>

            <div className="grid grid-cols-3 gap-2 text-[10px]">
              <div className="rounded-xl bg-white/10 p-2.5">
                <p className="text-[#E4D8FF] font-semibold">Available</p>
                <p className="mt-0.5 text-xs font-extrabold">
                  {naira(earnings.available_kobo)}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-2.5">
                <p className="text-[#E4D8FF] font-semibold">Pending</p>
                <p className="mt-0.5 text-xs font-extrabold">
                  {naira(earnings.pending_kobo)}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-2.5">
                <p className="text-[#E4D8FF] font-semibold">Paid out</p>
                <p className="mt-0.5 text-xs font-extrabold">
                  {naira(earnings.paid_out_kobo)}
                </p>
              </div>
            </div>

            <p className="text-[10px] leading-relaxed text-[#E4D8FF]">
              Pending earnings are released to Available once the buyer confirms
              receipt with your handover code.
            </p>
          </section>
        )}

        {loading ? (
          <p className="py-10 text-center text-xs text-[#77758A]">
            Loading your orders...
          </p>
        ) : error ? (
          <div className="rounded-2xl bg-white border border-[#E9E5F1] p-4 text-center">
            <p className="text-xs text-[#77758A]">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                void load();
              }}
              className="mt-3 rounded-full bg-[#6025C7] px-5 py-2.5 text-xs font-bold text-white"
            >
              Try again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={<Store className="w-6 h-6" />}
            title="No seller orders yet"
            description={
              DEMO_DATA_ENABLED || !API_CONFIGURED
                ? "Seller orders appear here once you are signed in against the live API."
                : "When someone buys one of your textbooks, the order and its handover code show up here."
            }
            action={
              <Link
                href="/library"
                className="rounded-full bg-[#6025C7] px-5 py-2.5 text-xs font-bold text-white"
              >
                Go to My Library
              </Link>
            }
          />
        ) : (
          orders.map((order) => {
            const status = statusCopy(order);

            return (
              <div
                key={order.id}
                className="rounded-2xl bg-white border border-[#E9E5F1] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-[#17152B]">
                      Order #{order.reference}
                    </p>
                    <p className="text-[11px] text-[#77758A]">
                      {order.buyer.name ?? "BookLoop parent"} ·{" "}
                      {order.delivery_address}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${status.className}`}
                    >
                      {status.label}
                    </span>
                    {order.paid_at && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                          order.payout_status === "released"
                            ? "bg-[#DCFCE7] text-[#16A36A]"
                            : order.payout_status === "refunded"
                            ? "bg-[#FEE2E2] text-[#D94848]"
                            : "bg-[#F3F1F8] text-[#77758A]"
                        }`}
                      >
                        {order.payout_status === "released"
                          ? "Payout released"
                          : order.payout_status === "refunded"
                          ? "Refunded"
                          : "Payout pending"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-semibold text-[#17152B] truncate">
                        {item.title} ×{item.quantity}
                      </span>
                      <span className="font-bold text-[#6025C7]">
                        {naira(item.subtotal_kobo)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#E9E5F1] flex items-center justify-between text-xs">
                  <span className="font-bold text-[#17152B]">
                    Your total: {naira(order.payout_amount_kobo)}
                  </span>
                  <span className="text-[11px] text-[#77758A]">
                    {order.delivery_option === "home"
                      ? "Home delivery"
                      : order.delivery_option === "school"
                      ? "School pickup"
                      : "Community pickup"}
                  </span>
                </div>

                {order.delivery_code ? (
                  <div className="rounded-2xl bg-[#FAF9FF] border border-dashed border-[#C9B6F2] p-3.5 space-y-2.5">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#77758A]">
                      Handover code
                    </p>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-2xl font-extrabold tracking-[0.4em] text-[#6025C7]">
                        {order.delivery_code}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyCode(order)}
                        className="rounded-full border border-[#6025C7] px-3 py-1.5 text-[11px] font-bold text-[#6025C7] flex items-center gap-1.5"
                      >
                        {copied === String(order.id) ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copied === String(order.id) ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#77758A]">
                      Give this code to the buyer only when you hand the books
                      over. They enter it in their app to confirm receipt and
                      release your payout.
                    </p>
                    {order.can_resend_code && (
                      <button
                        type="button"
                        disabled={resending === String(order.id)}
                        onClick={() => resendCode(order)}
                        className="text-[11px] font-bold text-[#6025C7] flex items-center gap-1.5 disabled:opacity-60"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        {resending === String(order.id)
                          ? "Sending..."
                          : "Resend code to my email"}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] p-3.5 flex items-center gap-2 text-[11px] text-[#77758A]">
                    <PackageCheck className="w-4 h-4 text-[#16A36A] shrink-0" />
                    {order.delivered_at
                      ? "Buyer confirmed receipt. Your payout has been released."
                      : "The handover code appears here once the buyer's payment is confirmed."}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </MobileShell>
  );
}

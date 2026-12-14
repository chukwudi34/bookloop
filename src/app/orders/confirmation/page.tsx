"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Clock, RotateCcw, Share2, XCircle } from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { SafeImage } from "@/components/common/SafeImage";
import { useBookLoop } from "@/lib/store";
import { formatNaira } from "@/lib/format";
import { ASSETS } from "@/lib/assets";

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderIdParam = searchParams.get("id");
  const { orders, lastOrderId, showToast } = useBookLoop();

  const order =
    orders.find((o) => o.id === (orderIdParam || lastOrderId)) ?? orders[0];
  const [overrideStatus, setOverrideStatus] = useState<
    "Success" | "Pending" | "Failed" | null
  >(null);

  const status = overrideStatus ?? order?.status ?? "Success";

  const handleShare = () => {
    showToast("Order summary shared!");
  };

  return (
    <MobileShell bgClass="bg-white">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 text-center">
        {/* Animated Icon matching Screen 10 */}
        {status === "Success" && (
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="relative mb-6 flex items-center justify-center"
          >
            {/* Subtle confetti dots */}
            <span className="absolute -top-3 -left-5 w-2.5 h-2.5 rounded-full bg-[#6025C7]" />
            <span className="absolute -top-4 right-0 w-2 h-2 rounded-full bg-[#EBA43B]" />
            <span className="absolute top-3 -right-7 w-3 h-1.5 rounded-full bg-[#38BDF8] rotate-45" />
            <span className="absolute bottom-0 -left-7 w-2.5 h-1.5 rounded-full bg-[#EC4899] -rotate-12" />
            <span className="absolute -bottom-3 right-2 w-2 h-2 rounded-full bg-[#16A36A]" />

            <div className="w-24 h-24 rounded-full bg-[#16A36A] text-white flex items-center justify-center shadow-[0_12px_30px_rgba(22,163,106,0.3)]">
              <Check className="w-12 h-12 stroke-[3]" />
            </div>
          </motion.div>
        )}

        {status === "Pending" && (
          <div className="w-24 h-24 rounded-full bg-[#FEF3C7] text-[#EBA43B] flex items-center justify-center mb-6">
            <Clock className="w-12 h-12" />
          </div>
        )}

        {status === "Failed" && (
          <div className="w-24 h-24 rounded-full bg-[#FEE2E2] text-[#D94848] flex items-center justify-center mb-6">
            <XCircle className="w-12 h-12" />
          </div>
        )}

        <h1 className="text-[24px] font-extrabold text-[#17152B]">
          {status === "Success"
            ? "Order Successful!"
            : status === "Pending"
            ? "Payment Pending"
            : "Payment Failed"}
        </h1>
        <p className="mt-2 text-sm text-[#77758A] max-w-[260px] leading-relaxed">
          {status === "Success"
            ? "Your books have been ordered successfully."
            : status === "Pending"
            ? "Waiting for bank transfer confirmation. This usually takes under 2 minutes."
            : "We could not complete your mock payment. Please retry with another method."}
        </p>

        {order && (
          <div className="mt-5 rounded-full bg-[#F5F1FF] border border-[#E9E5F1] px-4 py-2 text-xs font-bold text-[#17152B]">
            Order #{order.reference}
          </div>
        )}

        {/* Purchased Books Summary */}
        {order && (
          <div className="mt-5 w-full rounded-2xl bg-[#FAF9FF] border border-[#E9E5F1] p-3.5 text-left space-y-2.5">
            {order.items.map((item) => (
              <div
                key={item.bookId}
                className="flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <SafeImage
                    src={item.coverImage}
                    fallbackSrc={ASSETS.books.placeholder}
                    alt={item.title}
                    className="w-10 h-10 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#17152B] truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[#77758A]">
                      Qty {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#6025C7] shrink-0">
                  {formatNaira(item.price * item.quantity)}
                </span>
              </div>
            ))}
            <div className="h-px bg-[#E9E5F1]" />
            <div className="flex items-center justify-between text-xs font-extrabold text-[#17152B]">
              <span>Total Paid</span>
              <span>{formatNaira(order.total)}</span>
            </div>
          </div>
        )}

        {/* Primary & Secondary Actions matching Screen 10 */}
        <div className="mt-6 w-full space-y-3">
          {status === "Success" && (
            <>
              <Link
                href="/orders"
                className="w-full rounded-full bg-gradient-to-r from-[#6025C7] to-[#43158F] py-3.5 text-sm font-bold text-white shadow-[0_10px_22px_rgba(96,37,199,0.28)] block"
              >
                View Order
              </Link>
              <Link
                href="/home"
                className="w-full rounded-full border-2 border-[#6025C7] py-3.5 text-sm font-bold text-[#6025C7] block"
              >
                Continue Browsing
              </Link>
              <button
                type="button"
                onClick={handleShare}
                className="w-full py-2 text-xs font-bold text-[#77758A] flex items-center justify-center gap-1.5"
              >
                <Share2 className="w-3.5 h-3.5" />
                Share with Friends
              </button>
            </>
          )}

          {status === "Pending" && (
            <>
              <button
                type="button"
                onClick={() => {
                  setOverrideStatus("Success");
                  showToast("Payment verified!");
                }}
                className="w-full rounded-full bg-[#6025C7] py-3.5 text-sm font-bold text-white"
              >
                Confirm Payment Received
              </button>
              <Link
                href="/home"
                className="w-full rounded-full border border-[#E9E5F1] py-3.5 text-sm font-bold text-[#17152B] block"
              >
                Back to Home
              </Link>
            </>
          )}

          {status === "Failed" && (
            <>
              <Link
                href="/checkout"
                className="w-full rounded-full bg-[#D94848] py-3.5 text-sm font-bold text-white flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Retry Payment
              </Link>
              <Link
                href="/cart"
                className="w-full rounded-full border border-[#E9E5F1] py-3.5 text-sm font-bold text-[#17152B] block"
              >
                Return to Cart
              </Link>
            </>
          )}
        </div>
      </div>
    </MobileShell>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<MobileShell><div className="p-6 text-xs">Loading order...</div></MobileShell>}>
      <OrderConfirmationContent />
    </Suspense>
  );
}

"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MobileShell } from "@/components/navigation/MobileShell";
import { useBookLoop } from "@/lib/store";

function PaymentCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { confirmPayment, showToast } = useBookLoop();
  const [state, setState] = useState<"verifying" | "success" | "failed">("verifying");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const reference = searchParams.get("reference") ?? searchParams.get("trxref");

    const timeout = window.setTimeout(() => {
      if (!reference) {
        setState("failed");
        showToast("Missing payment reference", "error");
        return;
      }

      void confirmPayment(reference).then((ok) => {
        setState(ok ? "success" : "failed");
        if (ok) {
          showToast("Payment confirmed!");
          router.replace("/orders");
        }
      });
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [confirmPayment, router, searchParams, showToast]);

  return (
    <MobileShell bgClass="bg-[#FAF9FF]">
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-4">
        {state === "verifying" && (
          <>
            <div className="w-12 h-12 rounded-full border-4 border-[#EEE7FF] border-t-[#6025C7] animate-spin" />
            <h1 className="text-base font-extrabold text-[#17152B]">
              Verifying your payment
            </h1>
            <p className="text-xs text-[#77758A] leading-relaxed">
              Please wait while we confirm this transaction with Paystack.
            </p>
          </>
        )}

        {state === "failed" && (
          <>
            <h1 className="text-base font-extrabold text-[#17152B]">
              We couldn&apos;t verify this payment
            </h1>
            <p className="text-xs text-[#77758A] leading-relaxed">
              Your order is saved as pending. If you were charged, retry the payment
              from your orders page.
            </p>
            <button
              type="button"
              onClick={() => router.replace("/orders")}
              className="rounded-full bg-gradient-to-r from-[#6025C7] to-[#43158F] px-6 py-3 text-sm font-bold text-white"
            >
              View my orders
            </button>
          </>
        )}
      </div>
    </MobileShell>
  );
}

export default function PaymentCallbackPage() {
  return (
    <Suspense fallback={null}>
      <PaymentCallbackContent />
    </Suspense>
  );
}

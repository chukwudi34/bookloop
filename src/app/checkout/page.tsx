"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  CreditCard,
  Home,
  Landmark,
  MapPin,
  School,
  Wallet,
} from "lucide-react";
import { MobileShell } from "@/components/navigation/MobileShell";
import { HeaderBar } from "@/components/common/HeaderBar";
import { NIGERIAN_SCHOOLS } from "@/data/mock/bookloop-data";
import { useBookLoop } from "@/lib/store";
import { formatNaira } from "@/lib/format";
import type { OrderRecord } from "@/types";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const discount = Number(searchParams.get("discount") || 0);

  const { cart, getBookById, user, placeOrder, payForOrder, showToast } =
    useBookLoop();

  const [deliveryOption, setDeliveryOption] =
    useState<OrderRecord["deliveryOption"]>("school");
  const [schoolPoint, setSchoolPoint] = useState<string>(NIGERIAN_SCHOOLS[0]);
  const [homeAddress, setHomeAddress] = useState(
    `14 Folagbade Street, ${user.location}`
  );
  const [paymentMethod, setPaymentMethod] =
    useState<OrderRecord["paymentMethod"]>("paystack");
  const [submitting, setSubmitting] = useState(false);

  const items = cart
    .map((c) => {
      const book = getBookById(c.bookId);
      return book ? { ...c, book } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = items.reduce(
    (sum, item) => sum + item.book.price * item.quantity,
    0
  );
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const deliveryFee =
    deliveryOption === "home" ? 1000 : deliveryOption === "community" ? 300 : 500;
  const total = Math.max(0, subtotal + deliveryFee - discount);

  const handleConfirmOrder = async () => {
    if (items.length === 0) {
      showToast("Your cart is empty", "error");
      router.push("/cart");
      return;
    }

    const addressLabel =
      deliveryOption === "school"
        ? `${schoolPoint} Gate, ${user.location}`
        : deliveryOption === "community"
        ? `${user.location} Community Book Hub`
        : homeAddress;

    setSubmitting(true);

    try {
      const order = await placeOrder({
        deliveryOption,
        deliveryAddress: addressLabel,
        paymentMethod,
        discount,
      });

      if (!order) return;

      if (paymentMethod === "paystack") {
        const authorizationUrl = await payForOrder(order.id);

        if (authorizationUrl) {
          window.location.href = authorizationUrl;
          return;
        }

        showToast("Could not reach Paystack. Your order is saved as pending.", "error");
      }

      router.push(`/orders/confirmation?id=${order.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MobileShell bgClass="bg-[#FAF9FF]">
      <HeaderBar title="Checkout" backHref="/cart" />

      <div className="flex-1 flex flex-col px-4 pt-3 pb-8 space-y-5">
        {/* Delivery Option matching Screen 9 */}
        <section>
          <h2 className="text-sm font-extrabold text-[#17152B] mb-2.5">
            Delivery Option
          </h2>
          <div className="space-y-2.5">
            {[
              {
                id: "school" as const,
                title: "Pickup at School",
                subtitle: "Meet verified parent at school gate",
                price: 500,
                icon: School,
              },
              {
                id: "community" as const,
                title: "Community Pickup",
                subtitle: `${user.location} BookLoop Partner Hub`,
                price: 300,
                icon: Building2,
              },
              {
                id: "home" as const,
                title: "Home Delivery (₦1,000)",
                subtitle: "Same-day dispatch rider in city",
                price: 1000,
                icon: Home,
              },
            ].map((opt) => {
              const selected = deliveryOption === opt.id;
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDeliveryOption(opt.id)}
                  className={`w-full rounded-2xl border p-3.5 flex items-center justify-between gap-3 text-left transition-colors ${
                    selected
                      ? "border-[#6025C7] bg-white shadow-xs"
                      : "border-[#E9E5F1] bg-white/80"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        selected ? "border-[#6025C7]" : "border-[#D9D2EB]"
                      }`}
                    >
                      {selected && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#6025C7]" />
                      )}
                    </span>
                    <Icon className="w-4 h-4 text-[#6025C7] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#17152B] truncate">
                        {opt.title}
                      </p>
                      <p className="text-[11px] text-[#77758A] truncate">
                        {opt.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#6025C7] shrink-0">
                    {formatNaira(opt.price)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Address / Pickup Selection */}
        <section className="rounded-2xl bg-white border border-[#E9E5F1] p-3.5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#17152B]">
            <MapPin className="w-4 h-4 text-[#6025C7]" />
            <span>
              {deliveryOption === "home"
                ? "Delivery Address"
                : "Pickup Location"}
            </span>
          </div>
          {deliveryOption === "home" ? (
            <input
              type="text"
              value={homeAddress}
              onChange={(e) => setHomeAddress(e.target.value)}
              className="w-full rounded-xl bg-[#FAF9FF] border border-[#E9E5F1] px-3 py-2.5 text-xs font-medium text-[#17152B]"
            />
          ) : (
            <select
              value={schoolPoint}
              onChange={(e) => setSchoolPoint(e.target.value)}
              className="w-full rounded-xl bg-[#FAF9FF] border border-[#E9E5F1] px-3 py-2.5 text-xs font-semibold text-[#17152B]"
            >
              {NIGERIAN_SCHOOLS.map((s) => (
                <option key={s} value={s}>
                  {s} ({user.location})
                </option>
              ))}
            </select>
          )}
        </section>

        {/* Payment Method matching Screen 9 */}
        <section>
          <h2 className="text-sm font-extrabold text-[#17152B] mb-2.5">
            Payment Method
          </h2>
          <div className="space-y-2.5">
            {[
              {
                id: "paystack" as const,
                label: "Paystack (Card/USSD)",
                sub: "Mock demo payment — no charge",
                icon: CreditCard,
              },
              {
                id: "transfer" as const,
                label: "Bank Transfer",
                sub: "Instant NIP transfer simulation",
                icon: Landmark,
              },
              {
                id: "wallet" as const,
                label: "Wallet Balance",
                sub: `${formatNaira(user.walletBalance)} available`,
                icon: Wallet,
              },
            ].map((pm) => {
              const selected = paymentMethod === pm.id;
              const Icon = pm.icon;
              return (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`w-full rounded-2xl border p-3.5 flex items-center justify-between gap-3 text-left ${
                    selected
                      ? "border-[#6025C7] bg-white shadow-xs"
                      : "border-[#E9E5F1] bg-white/80"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        selected ? "border-[#6025C7]" : "border-[#D9D2EB]"
                      }`}
                    >
                      {selected && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#6025C7]" />
                      )}
                    </span>
                    <Icon className="w-4 h-4 text-[#6025C7]" />
                    <div>
                      <p className="text-xs font-bold text-[#17152B]">
                        {pm.label}
                      </p>
                      <p className="text-[11px] text-[#77758A]">{pm.sub}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Order Summary matching Screen 9 */}
        <section className="rounded-2xl bg-white border border-[#E9E5F1] p-4 space-y-2 text-xs">
          <h2 className="text-sm font-extrabold text-[#17152B] mb-1">
            Order Summary
          </h2>
          <div className="flex justify-between text-[#77758A]">
            <span>{itemCount} Items</span>
            <span className="font-bold text-[#17152B]">
              {formatNaira(subtotal)}
            </span>
          </div>
          <div className="flex justify-between text-[#77758A]">
            <span>Delivery</span>
            <span className="font-bold text-[#17152B]">
              {formatNaira(deliveryFee)}
            </span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-[#16A36A]">
              <span>Discount</span>
              <span className="font-bold">-{formatNaira(discount)}</span>
            </div>
          )}
          <div className="h-px bg-[#E9E5F1] my-1" />
          <div className="flex justify-between text-base font-extrabold text-[#17152B]">
            <span>Total</span>
            <span>{formatNaira(total)}</span>
          </div>
        </section>

        <button
          type="button"
          onClick={handleConfirmOrder}
          disabled={submitting}
          className="w-full rounded-full bg-gradient-to-r from-[#6025C7] to-[#43158F] py-4 text-sm font-bold text-white shadow-[0_10px_24px_rgba(96,37,199,0.32)] disabled:opacity-60"
        >
          {submitting ? "Processing…" : "Confirm Order"}
        </button>
      </div>
    </MobileShell>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<MobileShell><div className="p-6 text-xs">Loading checkout...</div></MobileShell>}>
      <CheckoutContent />
    </Suspense>
  );
}

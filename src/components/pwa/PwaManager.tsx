"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { Download, RefreshCw, Share, PlusSquare, X, Smartphone } from "lucide-react";
import { ASSETS } from "@/lib/assets";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const subscribeNoop = () => () => {};

export function PwaManager() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissedOverride, setDismissedOverride] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [updateWaiting, setUpdateWaiting] = useState<ServiceWorker | null>(null);

  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const isStandalone = useSyncExternalStore(
    subscribeNoop,
    () =>
      window.matchMedia("(display-mode: standalone)").matches ||
      // @ts-expect-error Safari iOS standalone flag
      Boolean(window.navigator.standalone),
    () => false
  );

  const isIOS = useSyncExternalStore(
    subscribeNoop,
    () =>
      /iPad|iPhone|iPod/.test(window.navigator.userAgent) &&
      !("MSStream" in window),
    () => false
  );

  const dismissedInStorage = useSyncExternalStore(
    subscribeNoop,
    () => window.sessionStorage.getItem("bookloop_pwa_dismissed") === "1",
    () => true
  );

  const dismissed = dismissedOverride || dismissedInStorage;

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then((registration) => {
          registration.addEventListener("updatefound", () => {
            const nextWorker = registration.installing;
            if (!nextWorker) return;
            nextWorker.addEventListener("statechange", () => {
              if (
                nextWorker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                setUpdateWaiting(nextWorker);
              }
            });
          });
        })
        .catch(() => {
          // ignore SW registration failure in unsupported contexts
        });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
        setDismissedOverride(true);
      }
      return;
    }
    setShowIosGuide(true);
  };

  const handleDismiss = () => {
    setDismissedOverride(true);
    window.sessionStorage.setItem("bookloop_pwa_dismissed", "1");
  };

  const handleApplyUpdate = () => {
    if (updateWaiting) {
      updateWaiting.postMessage({ type: "SKIP_WAITING" });
      window.location.reload();
    }
  };

  return (
    <>
      {updateWaiting && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-24px)] max-w-[406px] rounded-2xl bg-[#17152B] text-white px-4 py-3 shadow-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <RefreshCw className="w-4 h-4 text-[#86EFAC] shrink-0" />
            <p className="text-xs font-medium truncate">
              New BookLoop update ready
            </p>
          </div>
          <button
            type="button"
            onClick={handleApplyUpdate}
            className="shrink-0 rounded-full bg-[#6025C7] px-3 py-1.5 text-xs font-semibold text-white"
          >
            Update
          </button>
        </div>
      )}

      {isClient && !isStandalone && !dismissed && (deferredPrompt || isIOS) && (
        <div className="fixed bottom-22 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-[406px] rounded-2xl bg-white/95 backdrop-blur border border-[#E9E5F1] px-3.5 py-2.5 shadow-lg flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={ASSETS.icons.icon192}
              alt="BookLoop App Icon"
              className="w-9 h-9 rounded-xl border border-[#E9E5F1] shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#17152B] truncate">
                Install BookLoop App
              </p>
              <p className="text-[11px] text-[#77758A] truncate">
                {isIOS ? "Add to iPhone Home Screen" : "Fast offline textbook access"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleInstallClick}
              className="rounded-full bg-[#6025C7] px-3 py-1.5 text-[11px] font-semibold text-white flex items-center gap-1"
            >
              <Download className="w-3 h-3" />
              Install
            </button>
            <button
              type="button"
              aria-label="Dismiss install banner"
              onClick={handleDismiss}
              className="p-1.5 rounded-full text-[#77758A] hover:bg-[#F5F1FF]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {showIosGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end justify-center p-3"
          onClick={() => setShowIosGuide(false)}
        >
          <div
            className="w-full max-w-[410px] rounded-3xl bg-white p-5 shadow-2xl border border-[#E9E5F1]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#EEE7FF] flex items-center justify-center text-[#6025C7]">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#17152B]">
                    Install BookLoop
                  </h3>
                  <p className="text-xs text-[#77758A]">
                    Works standalone on iPhone & Android
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="p-2 rounded-full hover:bg-[#F5F1FF] text-[#77758A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-[#17152B]">
              <div className="flex items-start gap-3 rounded-2xl bg-[#FAF9FF] p-3 border border-[#E9E5F1]">
                <Share className="w-4 h-4 text-[#6025C7] shrink-0 mt-0.5" />
                <p>
                  <span className="font-semibold">1. Safari on iPhone/iPad:</span>{" "}
                  Tap the <span className="font-semibold">Share</span> icon at
                  the bottom bar, then choose{" "}
                  <span className="font-semibold">Add to Home Screen</span>.
                </p>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-[#FAF9FF] p-3 border border-[#E9E5F1]">
                <PlusSquare className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
                <p>
                  <span className="font-semibold">2. Chrome on Android / Desktop:</span>{" "}
                  Tap the browser menu (<span className="font-semibold">⋮</span>)
                  and select <span className="font-semibold">Install app</span>{" "}
                  or <span className="font-semibold">Add to Home screen</span>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="mt-4 w-full rounded-full bg-[#6025C7] py-3 text-sm font-semibold text-white"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}

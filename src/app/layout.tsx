import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BookLoopProvider } from "@/lib/store";
import { PwaManager } from "@/components/pwa/PwaManager";
import { ToastViewport } from "@/components/common/ToastViewport";
import { AppLoadingGate } from "@/components/common/AppLoadingGate";

export const metadata: Metadata = {
  title: "Buk2Buk — Buy · Sell · Exchange · Reuse Textbooks",
  description:
    "Give Books Another Chance. Save Money. Support Another Learner. Mobile-first educational textbook marketplace.",
  applicationName: "Buk2Buk",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Buk2Buk",
  },
  icons: {
    icon: [
      { url: "/assets/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/assets/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/assets/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#6025C7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <BookLoopProvider>
          <PwaManager />
          <AppLoadingGate>{children}</AppLoadingGate>
          <ToastViewport />
        </BookLoopProvider>
      </body>
    </html>
  );
}

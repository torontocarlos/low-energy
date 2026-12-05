import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ClinicHeader } from "@/components/ClinicHeader";
import { SiteFooter } from "@/components/SiteFooter";
import Script from "next/script";

export const metadata: Metadata = {
  // Every page's tab/bookmark/search title ends with "· Ajax Harwood Clinic"
  // per the canonical style guide. Child pages set only their own segment.
  title: {
    default: "Tired all the time? · Ajax Harwood Clinic",
    template: "%s · Ajax Harwood Clinic",
  },
  description:
    "A calm, structured way to prepare for a conversation with a clinician about fatigue. This tool gathers information; it does not diagnose.",
  robots: { index: false, follow: false }, // pilot: private, not indexed
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f3f8f8",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="flex min-h-full flex-col antialiased">
        <ClinicHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <Script src="https://ajaxharwoodclinic.com/wp-content/ahc-t.js?v=1" strategy="afterInteractive" />
      </body>
    </html>
  );
}

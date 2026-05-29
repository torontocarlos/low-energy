import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tired all the time? — Ajax Harwood Clinic",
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
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}

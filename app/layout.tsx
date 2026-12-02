import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "iWrap — 2026 Wrapped",
  description: "Build a shareable 2026 Wrapped artist card.",
  metadataBase: new URL("https://wrap.thejohncaleb.com"),
  openGraph: {
    title: "iWrap — 2026 Wrapped",
    description: "Build a shareable 2026 Wrapped artist card.",
    url: "https://wrap.thejohncaleb.com",
    siteName: "iWrap",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

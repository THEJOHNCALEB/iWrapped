import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "iWrapped — make your story",
  description: "Make a personal 2026 Wrapped story card. Your photos stay on your device.",
  metadataBase: new URL("https://wrap.thejohncaleb.com"),
  openGraph: {
    title: "iWrapped — make your story",
    description: "Make a personal 2026 Wrapped story card. Your photos stay on your device.",
    url: "https://wrap.thejohncaleb.com",
    siteName: "iWrapped",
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

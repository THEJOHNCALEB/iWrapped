import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "iWrap — Make anyone your #1 Top Artist",
  description: "Make anyone your #1 Top Artist this Wrapped season. Create and share a custom 2026 Wrapped story card.",
  metadataBase: new URL("https://iwrap.thejohncaleb.com"),
  openGraph: {
    title: "iWrap — Make anyone your #1 Top Artist",
    description: "Make anyone your #1 Top Artist this Wrapped season. Create and share a custom 2026 Wrapped story card.",
    url: "https://iwrap.thejohncaleb.com",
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

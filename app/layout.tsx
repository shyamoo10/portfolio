import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./polish.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://portfolio-kohl-two-57.vercel.app";
const siteTitle = "Shyam Raj | DevOps & Backend Engineer";
const siteDescription =
  "Shyam Raj | DevOps & Backend Engineer. I build reliable backends and automate how they ship.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  applicationName: "Shyam Raj Portfolio",
  authors: [{ name: "Shyam Raj" }],
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Shyam Raj Portfolio",
    title: siteTitle,
    description: siteDescription,
  },
  twitter: {
    card: "summary",
    title: siteTitle,
    description: siteDescription,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1a1b26",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

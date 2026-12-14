import type { Metadata } from "next";
import { AppProviders } from "@/components/providers/AppProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "HYCK — Everyday Essentials | Apparel, Accessories & More",
    template: "%s | HYCK",
  },
  description:
    "HYCK Apparel — Everyday Essentials crafted for your lifestyle. Shop T Shirts, Socks, Perfume, Cap, Bags, Shoes, and Towels.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Zen+Dots&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-white text-zinc-950 antialiased selection:bg-zinc-950 selection:text-white">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

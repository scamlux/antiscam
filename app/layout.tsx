import type { Metadata, Viewport } from "next";
import { messages } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: messages.uz.metaTitle,
  description: `${messages.uz.metaDescription} · ${messages.ru.metaDescription}`,
  openGraph: {
    title: `${messages.uz.metaTitle} · ${messages.ru.heroTitle}`,
    description: messages.uz.metaDescription,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f5f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1116" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}

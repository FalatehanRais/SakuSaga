import type { Metadata } from "next";
import { Nunito, Pixelify_Sans } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getI18n } from "@/lib/i18n/server";

import "./globals.css";

const pixel = Pixelify_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-pixel",
  display: "swap",
});

const body = Nunito({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();

  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    ),
    title: {
      default: t.meta.title,
      template: `%s · ${t.common.appName}`,
    },
    description: t.meta.description,
    icons: {
      icon: "/logo.svg",
    },
    openGraph: {
      title: t.meta.title,
      description: t.meta.description,
      type: "website",
      url: "/",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, t } = await getI18n();

  return (
    <html lang={locale} className="dark">
      <body className={`${pixel.variable} ${body.variable} font-sans`}>
        <TooltipProvider delayDuration={200}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-100 focus:border-2 focus:border-pixel-shadow focus:bg-gold focus:px-4 focus:py-2 focus:font-heading focus:text-[#2a1d16]"
          >
            {t.common.skipToContent}
          </a>
          {children}
          <Toaster position="top-center" closeButton />
        </TooltipProvider>
      </body>
    </html>
  );
}

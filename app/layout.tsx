import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Barlow_Condensed, Manrope, JetBrains_Mono } from "next/font/google";
import Preloader from "@/components/preloader";
import SmoothScroll from "@/components/ui/smooth-scroll";
import { nav, site } from "@/lib/content";
import "./globals.css";

const barlow = Barlow_Condensed({
  weight: "700",
  subsets: ["latin"],
  variable: "--font-barlow",
  display: "swap",
});
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  icons: { icon: "/src/png/nav-avatar.png" },
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.siteName,
    title: site.title,
    description: site.ogDescription,
    images: [{ url: site.ogImage, alt: site.ogImageAlt }],
  },
  twitter: {
    card: "summary_large_image",
    site: site.twitter,
    title: site.title,
    description: site.ogDescription,
    images: [site.ogImage],
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${barlow.variable} ${manrope.variable} ${jetbrains.variable}`}>
      <head>
        {/* Before first paint: skip the intro on repeat visits in this tab session. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(sessionStorage.getItem("intro-seen"))document.documentElement.dataset.intro="skip"}catch(e){}',
          }}
        />
        <noscript>
          <style>
            {".preloader{display:none!important}html{overflow:auto!important}.hero-pop{opacity:1!important;transform:none!important}"}
          </style>
        </noscript>
      </head>
      <body>
        <Preloader />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
        >
          {nav.skipLabel}
        </a>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}

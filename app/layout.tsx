import type { Metadata, Viewport } from "next";
import {
  IBM_Plex_Sans_Arabic,
  Noto_Kufi_Arabic,
  Noto_Sans_Math,
  Noto_Sans_Symbols_2,
} from "next/font/google";
import "./globals.css";

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

const notoKufi = Noto_Kufi_Arabic({
  subsets: ["arabic"],
  weight: ["600", "700", "800"],
  variable: "--font-noto-kufi",
  display: "swap",
});

// Fancy script letters for the owner greeting, plus floral ornaments.
const notoMath = Noto_Sans_Math({
  weight: "400",
  variable: "--font-noto-math",
  display: "swap",
});

const notoDecor = Noto_Sans_Symbols_2({
  subsets: ["symbols"],
  weight: "400",
  variable: "--font-noto-decor",
  display: "swap",
});

const title = "كوكو — حسّن صورتك وارفع دقتها إلى 4K";
const description =
  "ارفع أي صورة وحسّنها فورًا داخل متصفحك: رفع الدقة إلى 4K (3840 بكسل)، توضيح التفاصيل، وضبط الألوان، مع تحسين إضافي اختياري بالذكاء الاصطناعي، ثم تنزيلها على جوالك. بدون حساب.";

export const metadata: Metadata = {
  title,
  description,
  applicationName: "كوكو",
  keywords: ["تحسين الصور", "رفع دقة الصور", "تكبير الصور", "4K", "تحسين جودة الصور", "كوكو"],
  openGraph: {
    title,
    description,
    type: "website",
    locale: "ar_SA",
    siteName: "كوكو",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#eff1ec",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      data-scroll-behavior="smooth"
      className={`${plexArabic.variable} ${notoKufi.variable} ${notoMath.variable} ${notoDecor.variable} h-full bg-background antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        {children}
      </body>
    </html>
  );
}

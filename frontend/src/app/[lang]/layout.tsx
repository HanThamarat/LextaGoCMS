import type { Metadata } from "next";
import {
  Inter,
  Instrument_Serif,
  JetBrains_Mono,
  Noto_Sans_Thai,
  Noto_Serif,
  Noto_Serif_Thai,
  Sora,
} from "next/font/google";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { PageTransition } from "@/components/motion/PageTransition";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { densityInitScript } from "@/lib/density";
import { themeInitScript } from "@/lib/theme";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { localeMeta, locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/getDictionary";
import { StoreProvider } from "@/store/StoreProvider";
import "../globals.css";

const sora = Sora({ variable: "--font-sora", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "cyrillic"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin", "cyrillic"], weight: ["500"] });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: "italic" });
// Fallbacks for glyphs the brand fonts don't have (Thai everywhere, Cyrillic in Sora / Instrument Serif).
const notoThai = Noto_Sans_Thai({ variable: "--font-thai", subsets: ["thai"] });
const notoSerif = Noto_Serif({ variable: "--font-serif-cyrillic", subsets: ["cyrillic"], style: "italic", weight: "400" });
const notoSerifThai = Noto_Serif_Thai({ variable: "--font-serif-thai", subsets: ["thai"], weight: "400" });

const fontVars = [sora, inter, jetbrains, instrument, notoThai, notoSerif, notoSerifThai].map((f) => f.variable).join(" ");

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { meta } = await getDictionary();
  return {
    title: meta.title,
    description: meta.description,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `/${l}`])) },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const [locale, { admin }] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <html lang={localeMeta[locale].htmlLang} suppressHydrationWarning className={`${fontVars} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript + ";" + densityInitScript }} />
      </head>
      <body className="min-h-dvh overflow-x-clip" suppressHydrationWarning>
        <StoreProvider>
          <MotionProvider>
            <SmoothScroll />
            <ToastProvider dismissLabel={admin.toast.dismiss}>{children}</ToastProvider>
            <PageTransition />
          </MotionProvider>
        </StoreProvider>
      </body>
    </html>
  );
}

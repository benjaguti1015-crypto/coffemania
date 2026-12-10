import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Great_Vibes, Montserrat, Playfair_Display } from "next/font/google";
import "./globals.css";
import { BAJADA } from "@/lib/config";

const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"] });
const greatVibes = Great_Vibes({ variable: "--font-great-vibes", subsets: ["latin"], weight: "400" });
const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["500", "600"] });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });

const sitio = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(sitio),
  title: { default: "Coffemania y detalles · Café, flores y regalos", template: "%s · Coffemania y detalles" },
  description: `${BAJADA} Ramos, box y desayunos sorpresa en Tomé y Concepción.`,
  icons: { icon: "/brand/logo.png", apple: "/brand/logo.png" },
  openGraph: { images: ["/brand/logo.png"], locale: "es_CL", type: "website" },
};

export const viewport: Viewport = { themeColor: "#f8dadc" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-CL"
      className={`${playfair.variable} ${greatVibes.variable} ${cormorant.variable} ${montserrat.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}

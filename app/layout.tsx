import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";
import { preload } from "react-dom";
import { asset } from "@/lib/asset";
import "./globals.css";

const bodoni = Bodoni_Moda({ subsets: ["latin"], weight: ["400", "500", "800"], style: ["normal", "italic"], variable: "--font-bodoni", display: "swap" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-hanken", display: "swap" });

export const metadata: Metadata = {
  title: "Opaline · Porcelain Veneers & Cosmetic Dentistry, New York",
  description:
    "Porcelain veneers, professional whitening and smile makeovers on the Upper East Side. See your new smile in 3D before treatment begins.",
};

export const viewport: Viewport = {
  themeColor: "#dce4ef",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  preload(asset("/models/molar.bin"), { as: "fetch", crossOrigin: "anonymous" });
  return (
    <html lang="en" className={`${bodoni.variable} ${hanken.variable}`}>
      <body>{children}</body>
    </html>
  );
}

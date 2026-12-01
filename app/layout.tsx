import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { asset } from "@/lib/asset";
import "./globals.css";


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
    <html lang="en">
      <head>
        {/* Zodiak for display, Satoshi for text, served by Fontshare (free for commercial use) */}
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=zodiak@400,401,700,800&f[]=satoshi@400,500,700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}

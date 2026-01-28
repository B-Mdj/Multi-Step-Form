import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Join Us – Multi-Step Form",
  description: "Pixel-perfect multi-step form built with Next.js and shadcn/ui",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} bg-[#f5f6f8] text-slate-900 antialiased`}
      >
        {children}
      </body>
    </html>
  );
}

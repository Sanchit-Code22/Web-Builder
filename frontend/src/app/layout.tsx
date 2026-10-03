import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bureau of Indian Standards (BIS) | Standards & Conformity Assessment Portal",
  description: "Official National Regulatory Guidance Portal for Indian Standards, Quality Control Orders (QCOs), and Certification Schemes.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-800 antialiased">
        {children}
      </body>
    </html>
  );
}

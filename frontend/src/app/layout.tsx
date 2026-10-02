import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BIS Standards Copilot | SIH 2026",
  description: "AI-Powered Intelligent Assistant for Indian Standards & BIS Services - Team Apoclypze (PS 26107)",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="min-h-full flex flex-col font-sans bg-slate-900 text-slate-100">
        {children}
      </body>
    </html>
  );
}

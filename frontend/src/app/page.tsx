"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { ChatTab } from "@/components/ChatTab";
import { ComplianceTab } from "@/components/ComplianceTab";
import { SearchTab } from "@/components/SearchTab";
import { SourcesTab } from "@/components/SourcesTab";
import { Shield, Lock } from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState("chat");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
      {/* Official Government Top Masthead & Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Portal View */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        {activeTab === "chat" && <ChatTab />}
        {activeTab === "compliance" && <ComplianceTab />}
        {activeTab === "search" && <SearchTab />}
        {activeTab === "sources" && <SourcesTab />}
      </main>

      {/* Official Government Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-slate-600 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-blue-950 flex items-center justify-center text-white font-bold">
                <Shield className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <span className="font-bold text-blue-950 block">Bureau of Indian Standards (BIS)</span>
                <span className="text-slate-500 text-[11px] block">National Standards Body of India • Ministry of Consumer Affairs, Food & Public Distribution</span>
              </div>
            </div>

            <div className="flex items-center space-x-5 text-xs font-semibold text-slate-600">
              <a href="https://www.bis.gov.in" target="_blank" rel="noreferrer" className="hover:text-orange-600 transition">
                About BIS
              </a>
              <a href="https://standards.bis.gov.in" target="_blank" rel="noreferrer" className="hover:text-orange-600 transition">
                Standards Portal
              </a>
              <a href="https://www.manakonline.in" target="_blank" rel="noreferrer" className="hover:text-orange-600 transition">
                e-BIS Manakonline
              </a>
              <Link href="/admin" className="text-slate-500 hover:text-orange-700 flex items-center space-x-1 font-bold">
                <Lock className="w-3 h-3 text-slate-400" />
                <span>Officer Console</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-400 text-[11px]">
            <span>
              Smart India Hackathon 2026 • Problem Statement ID: 26107 (Smart Automation) • Team Apoclypze
            </span>
            <span>
              Official Government of India Digital Standards Initiative
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

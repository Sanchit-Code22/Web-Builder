"use client";

import React from "react";
import { Shield, Phone, ExternalLink, HelpCircle, FileText, CheckCircle, Search, Layers } from "lucide-react";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const navTabs = [
    { id: "chat", label: "Regulatory Guidance", icon: HelpCircle },
    { id: "compliance", label: "Product Compliance Check", icon: CheckCircle },
    { id: "search", label: "Standards & QCO Directory", icon: Search },
    { id: "sources", label: "Official Portals & Labs", icon: Layers },
  ];

  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-50 shadow-sm">
      {/* 1. Official Government of India Top Masthead */}
      <div className="bg-slate-100 text-slate-700 text-[11px] font-medium border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1.5 font-semibold text-slate-800">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-600 inline-block"></span>
              <span>भारत सरकार</span>
              <span className="text-slate-400">|</span>
              <span>GOVERNMENT OF INDIA</span>
            </span>
            <span className="hidden md:inline text-slate-500">
              उपभोक्ता मामले मंत्रालय | Ministry of Consumer Affairs, Food & Public Distribution
            </span>
          </div>

          <div className="flex items-center space-x-4 text-[11px] text-slate-600">
            <span className="flex items-center text-slate-700">
              <Phone className="w-3 h-3 mr-1 text-orange-600" />
              <span>National Consumer Helpline: 1915</span>
            </span>
            <a
              href="https://www.bis.gov.in"
              target="_blank"
              rel="noreferrer"
              className="hover:text-orange-600 flex items-center transition"
            >
              <span>Main BIS Portal</span>
              <ExternalLink className="w-2.5 h-2.5 ml-1 text-slate-400" />
            </a>
          </div>
        </div>
      </div>

      {/* 2. Tricolor National Accent Line */}
      <div className="h-1 w-full flex">
        <div className="h-full w-1/3 bg-orange-600"></div>
        <div className="h-full w-1/3 bg-white border-y border-slate-200"></div>
        <div className="h-full w-1/3 bg-emerald-600"></div>
      </div>

      {/* 3. Main Bureau of Indian Standards Identity Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Emblem & Bureau Branding */}
        <div className="flex items-center space-x-3.5">
          <div className="w-13 h-13 rounded-xl bg-gradient-to-b from-blue-950 to-blue-900 border-2 border-orange-600/60 p-2 flex flex-col items-center justify-center text-white shadow-sm flex-shrink-0">
            <Shield className="w-7 h-7 text-orange-400 fill-orange-400/20" />
            <span className="text-[8px] font-black tracking-widest text-slate-100 uppercase">BIS</span>
          </div>
          <div>
            <div className="text-[13px] font-bold text-orange-700 tracking-wide">
              भारतीय मानक ब्यूरो
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-blue-950 tracking-tight leading-tight">
              BUREAU OF INDIAN STANDARDS
            </div>
            <div className="text-[11px] text-slate-500 font-medium">
              National Standards Body of India • Manak Bhavan, New Delhi
            </div>
          </div>
        </div>

        {/* Official Initiatives Badge */}
        <div className="hidden lg:flex items-center space-x-3">
          <div className="bg-orange-50 border border-orange-200 px-3 py-1.5 rounded-lg text-right">
            <span className="block text-[11px] font-bold text-orange-950">Standards National Mission</span>
            <span className="block text-[10px] text-orange-700">Digital Conformity & QCO Portal</span>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg text-right">
            <span className="block text-[11px] font-bold text-emerald-950">Smart India Hackathon</span>
            <span className="block text-[10px] text-emerald-700">Problem Statement 26107</span>
          </div>
        </div>
      </div>

      {/* 4. Citizen Navigation Bar (Navy Blue with Saffron active highlight) */}
      <nav className="bg-blue-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between overflow-x-auto no-scrollbar">
          <div className="flex space-x-1 sm:space-x-2 py-1">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-3.5 sm:px-4 py-2.5 rounded-md text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                    isActive
                      ? "bg-orange-600 text-white shadow-sm font-bold"
                      : "text-slate-200 hover:bg-blue-900/80 hover:text-white"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-300"}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center text-xs text-slate-300 space-x-2 pl-4">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-[11px] text-slate-300 font-medium">Official Registry Active</span>
          </div>
        </div>
      </nav>
    </header>
  );
};

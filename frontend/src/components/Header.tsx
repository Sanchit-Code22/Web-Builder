"use client";

import React from "react";
import { ShieldCheck, Activity, CheckCircle2, AlertTriangle, ExternalLink } from "lucide-react";
import { HealthResponse } from "@/lib/api";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  health: HealthResponse | null;
  healthLoading: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  health,
  healthLoading,
}) => {
  const navTabs = [
    { id: "chat", label: "AI Copilot" },
    { id: "compliance", label: "Compliance Checker" },
    { id: "search", label: "Standards & QCOs" },
    { id: "sources", label: "Verified Sources" },
    { id: "admin", label: "Admin Telemetry" },
  ];

  return (
    <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-3">
          {/* Brand Identity */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg text-white tracking-tight">BIS Standards Copilot</span>
                <span className="px-2 py-0.5 text-xs font-semibold rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  SIH 2026 #26107
                </span>
              </div>
              <p className="text-xs text-slate-400">Team Apoclypze • Bureau of Indian Standards Automation</p>
            </div>
          </div>

          {/* System Health & Swagger */}
          <div className="flex items-center space-x-3">
            {healthLoading ? (
              <span className="flex items-center text-xs text-slate-400 bg-slate-800/80 px-3 py-1 rounded-full border border-slate-700">
                <Activity className="w-3.5 h-3.5 mr-1.5 animate-spin text-blue-400" />
                Connecting...
              </span>
            ) : health && health.status === "ok" ? (
              <span className="flex items-center text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                API v{health.version} Active
              </span>
            ) : (
              <span className="flex items-center text-xs text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30">
                <AlertTriangle className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
                Backend Offline
              </span>
            )}

            <a
              href="http://localhost:8000/api/docs"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex items-center text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 transition"
            >
              <span>Swagger API</span>
              <ExternalLink className="w-3 h-3 ml-1 text-slate-400" />
            </a>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex space-x-1 sm:space-x-2 border-t border-slate-800/80 pt-2 overflow-x-auto no-scrollbar">
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-t-lg transition border-b-2 whitespace-nowrap ${
                  isActive
                    ? "text-blue-400 border-blue-500 bg-blue-500/10"
                    : "text-slate-400 border-transparent hover:text-slate-200 hover:border-slate-700"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

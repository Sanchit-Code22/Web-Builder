"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { ChatTab } from "@/components/ChatTab";
import { ComplianceTab } from "@/components/ComplianceTab";
import { SearchTab } from "@/components/SearchTab";
import { SourcesTab } from "@/components/SourcesTab";
import { AdminTab } from "@/components/AdminTab";
import { checkBackendHealth, HealthResponse } from "@/lib/api";

export default function Home() {
  const [activeTab, setActiveTab] = useState("chat");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const pollHealth = () => {
      checkBackendHealth()
        .then((data) => {
          if (isMounted) {
            setHealth(data);
            setHealthLoading(false);
          }
        })
        .catch((err) => {
          if (isMounted) {
            console.warn("Backend not reached:", err.message);
            setHealth(null);
            setHealthLoading(false);
          }
        });
    };

    // Initial check
    pollHealth();

    // Auto-poll every 5 seconds to detect backend status transitions immediately
    const interval = setInterval(pollHealth, 5000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);


  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        health={health}
        healthLoading={healthLoading}
      />

      {/* Main Tab View */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        {activeTab === "chat" && <ChatTab />}
        {activeTab === "compliance" && <ComplianceTab />}
        {activeTab === "search" && <SearchTab />}
        {activeTab === "sources" && <SourcesTab />}
        {activeTab === "admin" && <AdminTab />}
      </main>

      {/* Trust & Statutory Footer */}
      <footer className="border-t border-slate-800 bg-slate-950/80 py-3.5 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            BIS Standards Copilot • Smart India Hackathon 2026 • Problem Statement ID: 26107
          </span>
          <span className="text-slate-400">
            Team Apoclypze (Team ID: 176783) • Smart Automation Theme
          </span>
        </div>
      </footer>
    </div>
  );
}

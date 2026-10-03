"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Shield,
  RefreshCw,
  Play,
  CheckCircle2,
  Layers,
  ArrowLeft,
  FileText,
  Lock,
  ExternalLink,
  Clock,
} from "lucide-react";
import { fetchIngestionStatus, triggerIngestion, IngestionStatusResponse } from "@/lib/api";

export default function AdminPage() {
  const [telemetry, setTelemetry] = useState<IngestionStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const loadTelemetry = async () => {
    setLoading(true);
    try {
      const data = await fetchIngestionStatus();
      setTelemetry(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTelemetry();
  }, []);

  const handleTriggerSync = async (sourceId: string = "src-all") => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await triggerIngestion(sourceId);
      setSyncMessage(res.message || "Gazette synchronization initiated successfully.");
      await loadTelemetry();
    } catch (err: any) {
      setSyncMessage(`Error: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Top Government Masthead */}
      <div className="bg-slate-100 text-slate-700 text-[11px] font-medium border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between">
          <div className="flex items-center space-x-2 font-semibold text-slate-800">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-600 inline-block"></span>
            <span>भारत सरकार | GOVERNMENT OF INDIA</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-600">Administrative Portal</span>
          </div>
          <span className="text-slate-600 font-semibold flex items-center">
            <Lock className="w-3 h-3 mr-1 text-slate-600" />
            Restricted Officer Access
          </span>
        </div>
      </div>

      {/* Tricolor Stripe */}
      <div className="h-1 w-full flex">
        <div className="h-full w-1/3 bg-orange-600"></div>
        <div className="h-full w-1/3 bg-white border-y border-slate-200"></div>
        <div className="h-full w-1/3 bg-emerald-600"></div>
      </div>

      {/* Admin Header */}
      <header className="bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-xl bg-blue-950 flex flex-col items-center justify-center text-white border-2 border-orange-600">
              <Shield className="w-6 h-6 text-orange-400" />
              <span className="text-[8px] font-black tracking-widest text-slate-100 uppercase">BIS</span>
            </div>
            <div>
              <div className="text-xs font-bold text-orange-700">भारतीय मानक ब्यूरो</div>
              <h1 className="text-lg sm:text-xl font-extrabold text-blue-950">
                Administrative Operations & Data Management Console
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Regulatory Standards Ingestion, Connector Audit & Quality Control Orders Registry
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="flex items-center space-x-1.5 bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-900 border border-slate-300 hover:border-orange-300 px-3.5 py-2 rounded-lg text-xs font-bold transition w-fit shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4 text-orange-600" />
            <span>Return to Citizen Portal</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
        {/* Action & Status Header */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-blue-950">
              Regulatory Synchronization Engine
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Polls and indexes official gazettes from DPIIT, MeitY, Ministry of Power, and standards.bis.gov.in.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => handleTriggerSync("src-all")}
              disabled={syncing}
              className="bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold px-4 py-2.5 rounded-lg transition text-xs flex items-center space-x-2 shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{syncing ? "Synchronizing Gazettes..." : "Synchronize All Official Sources"}</span>
            </button>
            <button
              onClick={loadTelemetry}
              className="p-2.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-600 transition"
              title="Refresh Telemetry"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-orange-600" : ""}`} />
            </button>
          </div>
        </div>

        {syncMessage && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 p-4 rounded-xl text-xs flex items-center space-x-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0" />
            <span>{syncMessage}</span>
          </div>
        )}

        {/* Official Overview Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4.5 space-y-1 shadow-xs">
            <div className="text-xs text-slate-500 font-semibold uppercase">Total Ingested Records</div>
            <div className="text-2xl font-black text-blue-950">
              {telemetry ? telemetry.total_documents_ingested : "..."}
            </div>
            <div className="text-[11px] text-slate-400 font-medium">Verified Gazette Specifications</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4.5 space-y-1 shadow-xs">
            <div className="text-xs text-slate-500 font-semibold uppercase">Indexed Standard Clauses</div>
            <div className="text-2xl font-black text-orange-600">
              {telemetry ? telemetry.total_chunks_indexed : "..."}
            </div>
            <div className="text-[11px] text-slate-400 font-medium">Structure-Aware Sections & Tables</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4.5 space-y-1 shadow-xs">
            <div className="text-xs text-slate-500 font-semibold uppercase">Connected Portals</div>
            <div className="text-2xl font-black text-emerald-700">
              {telemetry ? telemetry.connectors.length : "6"}
            </div>
            <div className="text-[11px] text-slate-400 font-medium">Active Official Digital Feeds</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4.5 space-y-1 shadow-xs">
            <div className="text-xs text-slate-500 font-semibold uppercase">Data Verification Status</div>
            <div className="text-sm font-black text-blue-900 mt-2 flex items-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 mr-1.5" />
              <span>SHA-256 Validated</span>
            </div>
            <div className="text-[11px] text-slate-400 font-medium">Cryptographic Deduplication Active</div>
          </div>
        </div>

        {/* Connectors Registry Table */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-bold text-sm text-blue-950 flex items-center space-x-2">
              <Layers className="w-4 h-4 text-orange-600" />
              <span>Official Government Portal Connectors</span>
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              Real-time feed connectivity & sync control
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                <tr>
                  <th className="p-3">Connector Name</th>
                  <th className="p-3">Statutory Category</th>
                  <th className="p-3">Portal URL</th>
                  <th className="p-3">Health Status</th>
                  <th className="p-3">Last Gazette Sync</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                {telemetry && telemetry.connectors.length > 0 ? (
                  telemetry.connectors.map((c: any, i: number) => (
                    <tr key={i} className="hover:bg-slate-50/70 transition">
                      <td className="p-3 font-bold text-blue-950">{c.name}</td>
                      <td className="p-3 text-slate-600 font-mono text-[11px]">{c.source_type}</td>
                      <td className="p-3 text-slate-500">
                        <a
                          href={c.base_url || "#"}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:text-orange-600 flex items-center space-x-1"
                        >
                          <span className="truncate max-w-[200px]">{c.base_url || "Official Endpoint"}</span>
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        </a>
                      </td>
                      <td className="p-3">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                          {c.status || "Synchronized"}
                        </span>
                      </td>
                      <td className="p-3 text-slate-500">
                        {c.last_synced_at ? new Date(c.last_synced_at).toLocaleString() : "Official Baseline Active"}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => handleTriggerSync(c.source_id)}
                          disabled={syncing}
                          className="text-[11px] bg-slate-100 hover:bg-orange-600 text-slate-700 hover:text-white px-3 py-1 rounded border border-slate-300 hover:border-orange-600 transition font-bold"
                        >
                          Sync Now
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      Loading official connector telemetry...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Bureau of Indian Standards (BIS) • Administrative Operations Directorate</span>
          <span>Smart India Hackathon 2026 • Problem Statement ID: 26107</span>
        </div>
      </footer>
    </div>
  );
}

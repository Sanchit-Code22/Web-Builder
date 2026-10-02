"use client";

import React, { useEffect, useState } from "react";
import { Activity, Play, RefreshCw, Layers, Database, ShieldAlert, CheckCircle2 } from "lucide-react";
import { fetchIngestionStatus, triggerIngestion, IngestionStatusResponse } from "@/lib/api";

export const AdminTab: React.FC = () => {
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
      setSyncMessage(res.message || "Ingestion triggered successfully.");
      await loadTelemetry();
    } catch (err: any) {
      setSyncMessage(`Error: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-4 space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Activity className="w-5 h-5 text-blue-400" />
            <span>Administrative Ingestion Telemetry & Connector Control</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Monitor real-time document ingestion, database chunks indexing, and trigger automated sync pipelines.
          </p>
        </div>

        <button
          onClick={() => handleTriggerSync("src-all")}
          disabled={syncing}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium px-4 py-2 rounded-xl transition text-xs flex items-center space-x-2 w-fit shadow-md shadow-blue-500/20"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{syncing ? "Triggering..." : "Sync All Sources"}</span>
        </button>
      </div>

      {syncMessage && (
        <div className="bg-blue-950/40 border border-blue-800/40 text-blue-300 p-3 rounded-xl text-xs flex items-center space-x-2">
          <Activity className="w-4 h-4 text-blue-400 animate-pulse flex-shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {/* Telemetry Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-4 text-center space-y-1">
          <div className="text-2xl font-bold text-white">
            {telemetry ? telemetry.total_documents_ingested : "..."}
          </div>
          <div className="text-xs text-slate-400">Total Documents Ingested</div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-4 text-center space-y-1">
          <div className="text-2xl font-bold text-blue-400">
            {telemetry ? telemetry.total_chunks_indexed : "..."}
          </div>
          <div className="text-xs text-slate-400">Structure-Aware Chunks</div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-4 text-center space-y-1">
          <div className="text-2xl font-bold text-emerald-400">
            {telemetry ? telemetry.connectors.length : "6"}
          </div>
          <div className="text-xs text-slate-400">Registered Connectors</div>
        </div>

        <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-4 text-center space-y-1">
          <div className="text-2xl font-bold text-purple-400">SHA-256</div>
          <div className="text-xs text-slate-400">Incremental Deduplication</div>
        </div>
      </div>

      {/* Connectors Status Table */}
      <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm text-white flex items-center space-x-2">
            <Layers className="w-4 h-4 text-blue-400" />
            <span>Connector Registry Status</span>
          </h3>
          <button
            onClick={loadTelemetry}
            className="text-xs text-slate-400 hover:text-white flex items-center space-x-1"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/60 text-slate-400 border-b border-slate-700/60">
              <tr>
                <th className="p-3">Source Name</th>
                <th className="p-3">Type</th>
                <th className="p-3">Status</th>
                <th className="p-3">Last Sync</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {telemetry && telemetry.connectors.length > 0 ? (
                telemetry.connectors.map((c: any, i: number) => (
                  <tr key={i} className="hover:bg-slate-800/30">
                    <td className="p-3 font-medium text-white">{c.name}</td>
                    <td className="p-3 font-mono text-slate-400">{c.source_type}</td>
                    <td className="p-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        {c.status || "Ready"}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400">
                      {c.last_synced_at ? new Date(c.last_synced_at).toLocaleString() : "Initial Seeded"}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleTriggerSync(c.source_id)}
                        disabled={syncing}
                        className="text-[11px] bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white px-2.5 py-1 rounded-md border border-slate-700 transition"
                      >
                        Sync
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500">
                    Loading connector registry...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

"use client";

import React, { useEffect, useState } from "react";
import { Globe, ExternalLink, CheckCircle2, ShieldCheck, Database, RefreshCw } from "lucide-react";
import { fetchSources, SourceItem } from "@/lib/api";

export const SourcesTab: React.FC = () => {
  const [sources, setSources] = useState<SourceItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSources = async () => {
    setLoading(true);
    try {
      const data = await fetchSources();
      setSources(data.sources);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSources();
  }, []);

  return (
    <div className="max-w-6xl mx-auto py-4 space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Globe className="w-5 h-5 text-blue-400" />
            <span>Verified Official BIS Data Sources</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Provenanced government portals and gazette notifications crawled, indexed, and cited by BIS Standards Copilot.
          </p>
        </div>

        <button
          onClick={loadSources}
          className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700 transition flex items-center space-x-1.5 w-fit"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Sources</span>
        </button>
      </div>

      {/* Sources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sources.map((s) => (
          <div
            key={s.id}
            className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-5 space-y-3 flex flex-col justify-between hover:border-slate-600 transition"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {s.source_type}
                </span>
                <span className="flex items-center text-[11px] text-emerald-400 font-mono">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Verified
                </span>
              </div>

              <h4 className="font-bold text-sm text-white">{s.name}</h4>
              <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                {s.description || "Official government portal providing standards, QCO orders, and certification guidelines."}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-mono text-[11px]">
                {s.documents_count} documents indexed
              </span>
              <a
                href={s.base_url}
                target="_blank"
                rel="noreferrer"
                className="text-blue-400 hover:underline flex items-center space-x-1"
              >
                <span>Visit Portal</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Data Governance Principles Card */}
      <div className="bg-slate-800/30 border border-slate-700/40 rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-sm text-white flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Data Governance & Legal Compliance Architecture</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300">
          <div className="space-y-1 bg-slate-900/40 p-3.5 rounded-xl border border-slate-800">
            <span className="font-semibold text-slate-200 block">Robots.txt & Terms Adherence</span>
            <p className="text-slate-400 leading-relaxed">
              Strictly respects official site access policies, rate limits (1.0s delay), and public gazette terms. No authentication bypass or private endpoints.
            </p>
          </div>

          <div className="space-y-1 bg-slate-900/40 p-3.5 rounded-xl border border-slate-800">
            <span className="font-semibold text-slate-200 block">SHA-256 Content Hashing</span>
            <p className="text-slate-400 leading-relaxed">
              Every ingested standard, gazette, and QCO is tracked with cryptographic hashes to ensure incremental sync without rewriting historical audit records.
            </p>
          </div>

          <div className="space-y-1 bg-slate-900/40 p-3.5 rounded-xl border border-slate-800">
            <span className="font-semibold text-slate-200 block">Zero Fabrication Principle</span>
            <p className="text-slate-400 leading-relaxed">
              The AI assistant is strictly bound to retrieved official text. If official records do not contain a product, the engine explicitly reports missing evidence.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

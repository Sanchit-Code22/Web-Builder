"use client";

import React, { useEffect, useState } from "react";
import { Globe, ExternalLink, CheckCircle2, ShieldCheck, RefreshCw, Building } from "lucide-react";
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
    <div className="max-w-6xl mx-auto py-2 space-y-5">
      {/* Title */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-lg bg-orange-100 text-orange-700">
              <Globe className="w-5 h-5" />
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-blue-950">
              Official BIS Digital Portals & Recognized Authorities
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1 pl-9">
            Verified National Standards Repositories, e-Licensing Portals, and NABL Laboratories
          </p>
        </div>

        <button
          onClick={loadSources}
          className="text-xs bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-900 px-3.5 py-1.5 rounded-lg border border-slate-200 hover:border-orange-300 transition flex items-center space-x-1.5 font-semibold w-fit"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-orange-600" : ""}`} />
          <span>Refresh Directory</span>
        </button>
      </div>

      {/* Sources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sources.map((s) => (
          <div
            key={s.id}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 flex flex-col justify-between hover:border-orange-300 hover:shadow-xs transition"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-900 border border-blue-200">
                  {s.source_type.replace("_", " ")}
                </span>
                <span className="flex items-center text-[11px] text-emerald-800 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                  Official Registry
                </span>
              </div>

              <h4 className="font-bold text-sm text-blue-950">{s.name}</h4>
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                {s.description || "Official government digital infrastructure providing standards, QCO orders, and certification guidelines."}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium text-[11px]">
                {s.documents_count} Verified Documents
              </span>
              <a
                href={s.base_url}
                target="_blank"
                rel="noreferrer"
                className="text-orange-600 hover:text-orange-800 font-semibold flex items-center space-x-1"
              >
                <span>Visit Portal</span>
                <ExternalLink className="w-3 h-3 ml-0.5" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Government Data Governance Framework */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-xs">
        <h3 className="font-bold text-sm text-blue-950 flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <span>Statutory Authority & Data Governance Framework</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-700">
          <div className="space-y-1.5 bg-slate-50 p-4 rounded-lg border border-slate-200">
            <span className="font-bold text-blue-950 block">Bureau of Indian Standards Act, 2016</span>
            <p className="text-slate-600 leading-relaxed">
              Functions under the statutory mandate of the Bureau of Indian Standards Act 2016, empowering the national standards body to formulate standards, operate conformity assessment schemes, and enforce QCOs.
            </p>
          </div>

          <div className="space-y-1.5 bg-slate-50 p-4 rounded-lg border border-slate-200">
            <span className="font-bold text-blue-950 block">Official Gazette Integrity</span>
            <p className="text-slate-600 leading-relaxed">
              All regulatory orders, effective dates, and mandatory schedules are synchronized with the Extraordinary Gazette of India published by the Department for Promotion of Industry and Internal Trade (DPIIT) and MeitY.
            </p>
          </div>

          <div className="space-y-1.5 bg-slate-50 p-4 rounded-lg border border-slate-200">
            <span className="font-bold text-blue-950 block">Zero Fabrication Compliance</span>
            <p className="text-slate-600 leading-relaxed">
              Every advisory is bound strictly to notified Indian Standards. Where an item is not yet regulated or lacks published testing protocols, the system explicitly advises formal consultation with the BIS Directorate.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

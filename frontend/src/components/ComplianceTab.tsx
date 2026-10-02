"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  FileCheck,
  Building2,
  Globe,
  HelpCircle,
  Download,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { checkCompliance, ComplianceResponse, ComplianceRequest } from "@/lib/api";

export const ComplianceTab: React.FC = () => {
  const [formData, setFormData] = useState<ComplianceRequest>({
    product_name: "Electric Storage Water Heater (Geyser)",
    manufacturer_location: "India",
    intended_market: "India",
    product_variant: "25 Litres, 2000W, Stationary Storage Type",
    intended_use: "Domestic household bathroom hot water supply",
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ComplianceResponse | null>(null);

  const presets = [
    {
      label: "Domestic Geyser (Scheme-I)",
      data: {
        product_name: "Electric Storage Geyser",
        manufacturer_location: "India",
        intended_market: "India",
        product_variant: "25L, 2000W storage type",
        intended_use: "Household hot water",
      },
    },
    {
      label: "Foreign Toy (FMCS Audit)",
      data: {
        product_name: "Electric Plastic Toy Car",
        manufacturer_location: "Vietnam",
        intended_market: "India",
        product_variant: "Battery powered electric motor",
        intended_use: "Children play",
      },
    },
    {
      label: "IT Laptop (CRS Scheme-II)",
      data: {
        product_name: "Laptop Computer",
        manufacturer_location: "India",
        intended_market: "India",
        product_variant: "65W USB-PD adapter with lithium battery",
        intended_use: "Office and personal computing",
      },
    },
    {
      label: "Export Only Geyser (Exemption)",
      data: {
        product_name: "Electric Water Heater",
        manufacturer_location: "India",
        intended_market: "Germany",
        product_variant: "50L, 230V",
        intended_use: "Export to European market",
      },
    },
    {
      label: "Handicraft Doll (Artisan Exemption)",
      data: {
        product_name: "Handmade Wooden Doll",
        manufacturer_location: "India",
        intended_market: "India",
        product_variant: "Handicraft artisan made wooden puppet",
        intended_use: "Traditional handicraft",
      },
    },
  ];

  const handleRunCheck = async (reqData?: ComplianceRequest) => {
    const dataToSubmit = reqData || formData;
    setLoading(true);
    try {
      const res = await checkCompliance(dataToSubmit);
      setResult(res);
    } catch (err: any) {
      alert("Compliance evaluation failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BIS_Compliance_Audit_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto py-4 space-y-6">
      {/* Title & Info Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <FileCheck className="w-5 h-5 text-blue-400" />
            <span>Structured Product Compliance Checker</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Deterministic regulatory decision engine evaluating product scope, jurisdiction, QCO mandates, and exemptions.
          </p>
        </div>

        {/* Demo Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-400 font-medium">Quick Demo Presets:</span>
          {presets.map((p, idx) => (
            <button
              key={idx}
              onClick={() => {
                setFormData(p.data);
                handleRunCheck(p.data);
              }}
              className="text-xs bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white px-2.5 py-1 rounded-md border border-slate-700 transition"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form Column (5 cols) */}
        <div className="lg:col-span-5 bg-slate-800/60 border border-slate-700/70 rounded-2xl p-5 space-y-4 shadow-lg">
          <h3 className="font-semibold text-sm text-slate-200">Product Fact Input</h3>

          <div className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-400 mb-1 font-medium">Product Generic Name *</label>
              <input
                type="text"
                value={formData.product_name}
                onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                placeholder="e.g. Electric Geyser, Baby Toy, Laptop"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">Product Variant / Technical Specs</label>
              <input
                type="text"
                value={formData.product_variant || ""}
                onChange={(e) => setFormData({ ...formData, product_variant: e.target.value })}
                placeholder="e.g. 25 Litres, 2000W storage type or Battery-operated"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">Manufacturing Country</label>
                <select
                  value={formData.manufacturer_location}
                  onChange={(e) => setFormData({ ...formData, manufacturer_location: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="India">India (Domestic)</option>
                  <option value="China">China</option>
                  <option value="Vietnam">Vietnam</option>
                  <option value="Germany">Germany</option>
                  <option value="USA">United States</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">Target Market</label>
                <select
                  value={formData.intended_market}
                  onChange={(e) => setFormData({ ...formData, intended_market: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="India">India (Domestic Sale)</option>
                  <option value="Germany">Export Only (Germany/EU)</option>
                  <option value="USA">Export Only (USA)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1 font-medium">Intended End-Use</label>
              <input
                type="text"
                value={formData.intended_use || ""}
                onChange={(e) => setFormData({ ...formData, intended_use: e.target.value })}
                placeholder="e.g. Household bathroom hot water, Children play"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <button
            onClick={() => handleRunCheck()}
            disabled={loading || !formData.product_name.trim()}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium py-2.5 rounded-xl transition shadow-lg shadow-blue-600/20 text-sm flex items-center justify-center space-x-2"
          >
            <span>{loading ? "Evaluating Rules..." : "Run Compliance Evaluation"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Results Verdict Column (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {result ? (
            <div className="bg-slate-800/60 border border-slate-700/70 rounded-2xl p-5 space-y-4 shadow-lg">
              {/* Verdict Header */}
              <div className="flex items-center justify-between border-b border-slate-700/70 pb-3">
                <div className="flex items-center space-x-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white shadow-md ${
                      result.certification_scheme?.includes("Exempt")
                        ? "bg-purple-600"
                        : result.confidence === "high"
                        ? "bg-emerald-600"
                        : "bg-amber-600"
                    }`}
                  >
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-base text-white">Compliance Determination</h4>
                    <span className="text-xs text-slate-400">Deterministic Evaluation Engine</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-mono uppercase ${
                      result.confidence === "high"
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                    }`}
                  >
                    {result.confidence} confidence
                  </span>
                  <button
                    onClick={handleDownloadReport}
                    className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 transition"
                    title="Export Audit Report"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Status Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700/50 space-y-1">
                  <span className="text-slate-400 block">Applicable Certification Scheme:</span>
                  <span className="font-semibold text-blue-300 text-sm block">
                    {result.certification_scheme || "Not Regulated / Insufficient Data"}
                  </span>
                </div>

                <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700/50 space-y-1">
                  <span className="text-slate-400 block">QCO Enforcement Status:</span>
                  <span className="font-semibold text-emerald-300 text-sm block">
                    {result.effective_date || "N/A"}
                  </span>
                </div>
              </div>

              {/* Standards Identified */}
              {result.identified_standards.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-300">Applicable Indian Standards:</span>
                  <div className="flex flex-wrap gap-2">
                    {result.identified_standards.map((std, i) => (
                      <span
                        key={i}
                        className="bg-blue-900/50 border border-blue-700/60 text-blue-200 text-xs px-2.5 py-1 rounded-md font-mono"
                      >
                        {std}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Governing QCO */}
              {result.potential_qcos.length > 0 && (
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-300">Governing Quality Control Order:</span>
                  <p className="text-xs text-purple-300 bg-purple-950/40 border border-purple-800/40 p-2 rounded-lg">
                    {result.potential_qcos.join(", ")}
                  </p>
                </div>
              )}

              {/* Missing Information / Clarifications */}
              {result.missing_information.length > 0 && (
                <div className="bg-amber-950/30 border border-amber-800/40 rounded-xl p-3 space-y-1 text-xs">
                  <span className="font-semibold text-amber-300 flex items-center">
                    <HelpCircle className="w-3.5 h-3.5 mr-1" />
                    Missing Information for Final Legal Verdict:
                  </span>
                  <ul className="text-amber-200/80 list-disc list-inside space-y-0.5">
                    {result.missing_information.map((info, idx) => (
                      <li key={idx}>{info}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Action Plan Next Steps */}
              {result.next_steps.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-700/60">
                  <span className="text-xs font-semibold text-slate-300 flex items-center">
                    <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                    Actionable Certification Roadmap:
                  </span>
                  <ul className="text-xs text-slate-300 space-y-1.5 pl-1">
                    {result.next_steps.map((step, idx) => (
                      <li key={idx} className="flex items-start space-x-1.5">
                        <span className="text-emerald-400 font-bold">•</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Statutory Disclaimer */}
              <p className="text-[11px] text-slate-500 italic pt-1 border-t border-slate-800">
                Notice: This determination is generated by deterministic rule analysis based on gazette notifications.
                Manufacturers must confirm formal scope inclusions with the Bureau of Indian Standards before distribution.
              </p>
            </div>
          ) : (
            <div className="bg-slate-800/30 border border-slate-700/40 border-dashed rounded-2xl p-10 text-center text-slate-400 space-y-3">
              <Building2 className="w-10 h-10 mx-auto text-slate-500" />
              <h4 className="font-semibold text-white text-sm">Ready for Compliance Check</h4>
              <p className="text-xs max-w-sm mx-auto leading-relaxed">
                Fill in the product parameters on the left or select a preset to evaluate standards, QCO orders, and certification schemes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

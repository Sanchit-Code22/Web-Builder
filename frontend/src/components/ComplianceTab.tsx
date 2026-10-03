"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  FileCheck,
  Building2,
  HelpCircle,
  Download,
  ArrowRight,
  Award,
  AlertCircle,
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
      label: "Export Only Geyser (Order 4 Exemption)",
      data: {
        product_name: "Electric Water Heater",
        manufacturer_location: "India",
        intended_market: "Germany",
        product_variant: "50L, 230V",
        intended_use: "Export to European market",
      },
    },
    {
      label: "Handicraft Toy (Artisan Exemption)",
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
    const reportData = {
      authority: "Bureau of Indian Standards (BIS)",
      assessment: "Product Conformity & Quality Control Order Determination Report",
      generated_date: new Date().toISOString(),
      submitted_product: formData.product_name,
      specifications: formData.product_variant,
      jurisdiction: formData.manufacturer_location === "India" ? "Domestic (Scheme-I)" : "Foreign (FMCS)",
      statutory_determination: result.certification_scheme,
      applicable_standards: result.identified_standards,
      governing_orders: result.potential_qcos,
      enforcement_timeline: result.effective_date,
      actionable_guidance: result.next_steps,
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BIS_Compliance_Determination_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto py-2 space-y-5">
      {/* Title & Official Subhead */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-lg bg-orange-100 text-orange-700">
              <FileCheck className="w-5 h-5" />
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-blue-950">
              Product Compliance & QCO Assessment Portal
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1 pl-9">
            Official Conformity Assessment Determination • Scheme-I (ISI Mark), Scheme-II (CRS), FMCS & Statutory Exemptions
          </p>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-600 font-semibold">Test Products:</span>
          {presets.map((p, idx) => (
            <button
              key={idx}
              onClick={() => {
                setFormData(p.data);
                handleRunCheck(p.data);
              }}
              className="text-xs bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-900 px-2.5 py-1 rounded border border-slate-200 hover:border-orange-300 transition font-medium"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Input Form (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
          <div className="border-b border-slate-100 pb-2.5 flex items-center justify-between">
            <h3 className="font-bold text-sm text-blue-950">1. Product Specifications</h3>
            <span className="text-[10px] text-slate-500 font-medium">Step 1 of 2</span>
          </div>

          <div className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-700 mb-1 font-semibold">
                Generic Product Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.product_name}
                onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                placeholder="e.g. Electric Storage Geyser, Infant Toy, Laptop"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-semibold">
                Technical Specifications & Rating
              </label>
              <input
                type="text"
                value={formData.product_variant || ""}
                onChange={(e) => setFormData({ ...formData, product_variant: e.target.value })}
                placeholder="e.g. 25 Litres, 2000W, 230V or Battery operated"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 mb-1 font-semibold">Manufacturing Location</label>
                <select
                  value={formData.manufacturer_location}
                  onChange={(e) => setFormData({ ...formData, manufacturer_location: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
                >
                  <option value="India">India (Domestic)</option>
                  <option value="China">China</option>
                  <option value="Vietnam">Vietnam</option>
                  <option value="Germany">Germany</option>
                  <option value="USA">United States</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-semibold">Target Market</label>
                <select
                  value={formData.intended_market}
                  onChange={(e) => setFormData({ ...formData, intended_market: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
                >
                  <option value="India">Domestic Sale (India)</option>
                  <option value="Germany">Export Only (EU)</option>
                  <option value="USA">Export Only (USA)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-semibold">Intended Purpose / Application</label>
              <input
                type="text"
                value={formData.intended_use || ""}
                onChange={(e) => setFormData({ ...formData, intended_use: e.target.value })}
                placeholder="e.g. Household bathroom hot water, Children play"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
              />
            </div>
          </div>

          <button
            onClick={() => handleRunCheck()}
            disabled={loading || !formData.product_name.trim()}
            className="w-full bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold py-2.5 rounded-lg transition text-sm flex items-center justify-center space-x-2 shadow-sm"
          >
            <span>{loading ? "Checking Official Standards..." : "Determine Regulatory Compliance"}</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>

        {/* Right Column: Assessment Verdict (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {result ? (
            <div className="bg-white border-2 border-slate-200 rounded-xl p-5 sm:p-6 space-y-4 shadow-sm">
              {/* Verdict Top Bar */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white shadow-xs ${
                      result.certification_scheme?.includes("Exempt")
                        ? "bg-purple-700"
                        : "bg-emerald-700"
                    }`}
                  >
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-base text-blue-950">Official Compliance Verdict</h4>
                    <span className="text-xs text-slate-500 font-medium">Bureau of Indian Standards Advisory</span>
                  </div>
                </div>

                <button
                  onClick={handleDownloadReport}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-900 border border-slate-200 hover:border-orange-300 transition text-xs font-semibold flex items-center space-x-1"
                >
                  <Download className="w-3.5 h-3.5 text-orange-600 mr-1" />
                  <span>Download Report</span>
                </button>
              </div>

              {/* Status Banner */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                  <span className="text-slate-500 font-medium block">Governing Certification Scheme:</span>
                  <span className="font-bold text-blue-950 text-sm block mt-0.5">
                    {result.certification_scheme || "Not Under Compulsory Certification"}
                  </span>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                  <span className="text-slate-500 font-medium block">Quality Control Order Status:</span>
                  <span className="font-bold text-emerald-800 text-sm block mt-0.5">
                    {result.effective_date || "Mandatory Under Law"}
                  </span>
                </div>
              </div>

              {/* Indian Standards Found */}
              {result.identified_standards.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-700">Applicable Indian Standard(s):</span>
                  <div className="flex flex-wrap gap-2">
                    {result.identified_standards.map((std, i) => (
                      <span
                        key={i}
                        className="bg-orange-50 border border-orange-300 text-orange-950 text-xs px-2.5 py-1 rounded font-mono font-bold"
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
                  <span className="text-xs font-bold text-slate-700">Notified Quality Control Order (QCO):</span>
                  <p className="text-xs text-blue-950 bg-blue-50 border border-blue-200 p-2.5 rounded-lg font-medium">
                    {result.potential_qcos.join(", ")}
                  </p>
                </div>
              )}

              {/* Missing Information / Clarifications */}
              {result.missing_information.length > 0 && (
                <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 space-y-1 text-xs text-amber-950">
                  <span className="font-bold flex items-center text-amber-900">
                    <AlertCircle className="w-4 h-4 mr-1 text-amber-600" />
                    Additional Information Needed for Precise Classification:
                  </span>
                  <ul className="list-disc list-inside space-y-0.5 text-amber-900 font-medium pl-1">
                    {result.missing_information.map((info, idx) => (
                      <li key={idx}>{info}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Step-by-Step Action Roadmap */}
              {result.next_steps.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-blue-950 flex items-center">
                    <ShieldCheck className="w-4 h-4 mr-1 text-emerald-600" />
                    Statutory Action Plan for Certification:
                  </span>
                  <ul className="text-xs text-slate-700 space-y-1.5 pl-1">
                    {result.next_steps.map((step, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <span className="text-orange-600 font-bold">•</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Official Disclaimer */}
              <p className="text-[11px] text-slate-400 italic pt-1 border-t border-slate-100">
                Official Note: This assessment is based on the Bureau of Indian Standards Act 2016 and published Gazette Quality Control Orders. Manufacturers and importers must verify specific scope inclusions with the designated BIS Regional Office.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500 space-y-3 shadow-xs">
              <Building2 className="w-12 h-12 mx-auto text-slate-400" />
              <h4 className="font-bold text-slate-800 text-sm">Ready for Compliance Check</h4>
              <p className="text-xs max-w-sm mx-auto text-slate-500 leading-relaxed">
                Provide your product parameters on the left or select a sample product preset to determine applicable Indian Standards and licensing requirements.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

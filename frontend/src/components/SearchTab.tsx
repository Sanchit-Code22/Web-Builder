"use client";

import React, { useState, useEffect } from "react";
import { Search, ExternalLink, BookOpen, FileText, CheckCircle2 } from "lucide-react";
import { searchStandards, SearchResultItem } from "@/lib/api";

export const SearchTab: React.FC = () => {
  const [query, setQuery] = useState("IS 2082");
  const [category, setCategory] = useState<string>("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const quickLookups = [
    "IS 2082:1993",
    "IS 9873 (Part 1)",
    "IS/IEC 62368-1",
    "Electric Water Heater",
    "Toys Safety",
    "Hydrostatic pressure test",
  ];

  const handleSearch = async (searchTerm?: string) => {
    const term = searchTerm !== undefined ? searchTerm : query;
    if (!term.trim()) return;

    setLoading(true);
    setSearched(true);
    try {
      const res = await searchStandards(term, category || undefined, 10);
      setResults(res.results);
    } catch (err: any) {
      alert("Search failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch("IS 2082");
  }, []);

  return (
    <div className="max-w-6xl mx-auto py-2 space-y-5">
      {/* Title */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs">
        <div className="flex items-center space-x-2">
          <span className="p-1.5 rounded-lg bg-orange-100 text-orange-700">
            <BookOpen className="w-5 h-5" />
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-blue-950">
            Indian Standards & QCO Gazette Registry
          </h2>
        </div>
        <p className="text-xs text-slate-500 mt-1 pl-9">
          Official Database of Indian Standards Specifications, Quality Control Orders, Sampling Procedures & Mandates
        </p>
      </div>

      {/* Search Bar & Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3.5 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search by IS standard number (e.g. IS 2082), product, or clause..."
              className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
            />
          </div>

          <div className="sm:w-64">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white font-medium"
            >
              <option value="">All Standard Categories</option>
              <option value="Domestic Electrical Appliances">Domestic Electrical Appliances</option>
              <option value="Toys and Children Products">Toys & Children Products</option>
              <option value="Electronics & IT Goods">Electronics & IT Goods</option>
              <option value="Cement and Concrete">Cement and Concrete</option>
            </select>
          </div>

          <button
            onClick={() => handleSearch()}
            disabled={loading}
            className="bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-lg transition text-sm flex items-center justify-center space-x-1.5 shadow-sm"
          >
            <span>{loading ? "Searching..." : "Search Registry"}</span>
          </button>
        </div>

        {/* Quick Chips */}
        <div className="flex items-center gap-1.5 flex-wrap pt-1">
          <span className="text-xs text-slate-500 font-semibold">Common Lookups:</span>
          {quickLookups.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                setQuery(item);
                handleSearch(item);
              }}
              className="text-xs bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-900 px-2.5 py-1 rounded border border-slate-200 hover:border-orange-300 transition font-medium"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Results List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-600 px-1">
          <span className="font-semibold">{results.length} official standard clauses retrieved</span>
          {searched && (
            <span className="text-emerald-700 font-medium flex items-center">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
              Verified Official Gazette Records
            </span>
          )}
        </div>

        {results.length > 0 ? (
          <div className="grid grid-cols-1 gap-3.5">
            {results.map((res) => (
              <div
                key={res.id}
                className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-2.5 hover:border-orange-300 hover:shadow-xs transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div className="flex items-center space-x-2">
                    {res.is_number && (
                      <span className="bg-orange-50 border border-orange-300 text-orange-950 font-mono text-xs px-2.5 py-0.5 rounded font-bold">
                        {res.is_number}
                      </span>
                    )}
                    <h4 className="font-bold text-sm text-blue-950">{res.title}</h4>
                  </div>

                  <a
                    href={res.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-orange-600 hover:text-orange-800 text-xs font-semibold flex items-center space-x-1"
                  >
                    <span>View Official Portal</span>
                    <ExternalLink className="w-3 h-3 ml-0.5" />
                  </a>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                  {res.snippet}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1">
                  {res.qco_number && (
                    <span>
                      <strong className="text-slate-700">Governing QCO:</strong> {res.qco_number}
                    </span>
                  )}
                  {res.effective_date && (
                    <span>
                      <strong className="text-slate-700">Enforcement Date:</strong> {res.effective_date}
                    </span>
                  )}
                  <span>
                    <strong className="text-slate-700">Record Type:</strong> {res.document_type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-slate-400 bg-white border border-slate-200 rounded-xl">
            {loading ? "Searching official standards registry..." : "No matching standards found. Please try a different product name or standard number."}
          </div>
        )}
      </div>
    </div>
  );
};

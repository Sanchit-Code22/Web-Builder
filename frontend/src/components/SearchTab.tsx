"use client";

import React, { useState, useEffect } from "react";
import { Search, ExternalLink, Filter, BookOpen, Layers } from "lucide-react";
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
    "Toys safety",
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
    <div className="max-w-6xl mx-auto py-4 space-y-6">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-white flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-blue-400" />
          <span>Indian Standards & QCO Registry Search</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Explore the official database of Indian Standards, Quality Control Orders, testing clauses, and certification schemes.
        </p>
      </div>

      {/* Search Bar & Filters */}
      <div className="bg-slate-800/60 border border-slate-700/70 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-lg">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search by IS number (e.g. IS 2082), product name, or keyword..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="sm:w-64">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Categories</option>
              <option value="Domestic Electrical Appliances">Domestic Electrical Appliances</option>
              <option value="Toys and Children Products">Toys & Children Products</option>
              <option value="Electronics & IT Goods">Electronics & IT Goods</option>
              <option value="Cement and Concrete">Cement and Concrete</option>
            </select>
          </div>

          <button
            onClick={() => handleSearch()}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium px-5 py-2.5 rounded-xl transition text-sm flex items-center justify-center space-x-1.5"
          >
            <span>{loading ? "Searching..." : "Search"}</span>
          </button>
        </div>

        {/* Quick Chips */}
        <div className="flex items-center gap-1.5 flex-wrap pt-1">
          <span className="text-xs text-slate-400 font-medium">Quick Lookups:</span>
          {quickLookups.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                setQuery(item);
                handleSearch(item);
              }}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-0.5 rounded-md border border-slate-700 transition"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Results List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>{results.length} official document clauses retrieved</span>
          {searched && <span className="font-mono text-blue-400">Hybrid Keyword + Vector RRF</span>}
        </div>

        {results.length > 0 ? (
          <div className="grid grid-cols-1 gap-3.5">
            {results.map((res) => (
              <div
                key={res.id}
                className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-4 space-y-2.5 hover:border-slate-600 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    {res.is_number && (
                      <span className="bg-blue-900/60 border border-blue-700/60 text-blue-300 font-mono text-xs px-2.5 py-0.5 rounded-md font-semibold">
                        {res.is_number}
                      </span>
                    )}
                    <h4 className="font-bold text-sm text-white">{res.title}</h4>
                  </div>

                  <div className="flex items-center space-x-3 text-xs">
                    <span className="text-slate-400 font-mono text-[11px]">RRF: {res.score}</span>
                    <a
                      href={res.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-400 hover:text-blue-300 flex items-center space-x-1"
                    >
                      <span>Official Source</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/40 p-3 rounded-lg border border-slate-800/80 font-mono">
                  {res.snippet}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
                  {res.qco_number && (
                    <span>
                      <strong className="text-slate-300">QCO:</strong> {res.qco_number}
                    </span>
                  )}
                  {res.effective_date && (
                    <span>
                      <strong className="text-slate-300">Effective:</strong> {res.effective_date}
                    </span>
                  )}
                  <span>
                    <strong className="text-slate-300">Type:</strong> {res.document_type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-slate-400 border border-slate-800 border-dashed rounded-xl">
            {loading ? "Searching official standards..." : "No matching standards found. Try a different query."}
          </div>
        )}
      </div>
    </div>
  );
};

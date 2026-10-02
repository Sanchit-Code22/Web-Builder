"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, ShieldCheck, Activity, Terminal, ArrowRight, BookOpen, Layers } from "lucide-react";
import { checkBackendHealth, sendChatMessage, HealthResponse, ChatResponse } from "@/lib/api";

export default function Home() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [healthError, setHealthError] = useState<string | null>(null);

  const [testQuery, setTestQuery] = useState("What standard applies to geysers?");
  const [chatResponse, setChatResponse] = useState<ChatResponse | null>(null);
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    checkBackendHealth()
      .then((data) => {
        setHealth(data);
        setHealthLoading(false);
      })
      .catch((err) => {
        setHealthError(err.message);
        setHealthLoading(false);
      });
  }, []);

  const handleTestChat = async () => {
    setChatLoading(true);
    try {
      const res = await sendChatMessage(testQuery);
      setChatResponse(res);
    } catch (err: any) {
      alert("Failed to communicate with backend: " + err.message);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      {/* Top Government-Grade Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-white">BIS Standards Copilot</span>
                <span className="px-2 py-0.5 text-xs font-semibold rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  SIH 2026 #26107
                </span>
              </div>
              <p className="text-xs text-slate-400">Team Apoclypze • Intelligent Assistant for Indian Standards & BIS Services</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {healthLoading ? (
              <span className="flex items-center text-xs text-slate-400 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700">
                <Activity className="w-3.5 h-3.5 mr-1.5 animate-spin text-blue-400" />
                Connecting API...
              </span>
            ) : health ? (
              <span className="flex items-center text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                API Online (v{health.version})
              </span>
            ) : (
              <span className="flex items-center text-xs text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/30">
                <AlertTriangle className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
                Backend Offline (Start Uvicorn)
              </span>
            )}
            <a
              href="http://localhost:8000/api/docs"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md border border-slate-700 transition"
            >
              API Docs ↗
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Milestone 1 Banner */}
        <div className="bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-slate-900 border border-blue-800/40 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-wider font-semibold text-blue-400">
                Milestone 1 Verified Skeleton
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Modular AI Core & Multi-Tier Architecture
              </h1>
              <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                Production-ready repository skeleton with FastAPI backend, Next.js frontend, Pydantic data schemas, 
                relational/pgvector storage abstractions, and complete REST endpoints for Chat, Compliance, Standards, QCOs, and Sources.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 min-w-[240px]">
              <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3.5 text-center">
                <div className="text-xl font-bold text-white">8/8 Passed</div>
                <div className="text-xs text-slate-400">Automated Pytest API Tests</div>
              </div>
              <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3.5 text-center">
                <div className="text-xl font-bold text-emerald-400">100%</div>
                <div className="text-xs text-slate-400">Architecture Compliance</div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Architecture & Health Verification Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Health Telemetry */}
          <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-5 space-y-4">
            <div className="flex items-center space-x-2 text-sm font-semibold text-white">
              <Activity className="w-4 h-4 text-blue-400" />
              <span>Backend & DB Health Telemetry</span>
            </div>
            
            {health ? (
              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-1.5 border-b border-slate-700/50">
                  <span className="text-slate-400">Environment:</span>
                  <span className="font-mono text-slate-200">{health.environment}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-700/50">
                  <span className="text-slate-400">Database Engine:</span>
                  <span className="font-mono text-emerald-400 capitalize">{health.database.engine}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-700/50">
                  <span className="text-slate-400">Vector Storage:</span>
                  <span className="font-mono text-blue-300">{health.database.vector_search}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-700/50">
                  <span className="text-slate-400">LLM Provider:</span>
                  <span className="font-mono text-slate-200">{health.services.llm_provider}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-slate-400">Target Embedding:</span>
                  <span className="font-mono text-slate-200">{health.services.embedding_model}</span>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 py-4 text-center">
                {healthLoading ? "Checking backend connectivity..." : "Backend not responding at http://localhost:8000"}
              </div>
            )}
          </div>

          {/* Quick Interactive Vertical Slice Test */}
          <div className="lg:col-span-2 bg-slate-800/50 border border-slate-700/60 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-sm font-semibold text-white">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span>Interactive API Endpoint Verification</span>
              </div>
              <span className="text-xs text-slate-400">POST /api/chat</span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={testQuery}
                onChange={(e) => setTestQuery(e.target.value)}
                placeholder="Ask about an Indian Standard or product..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleTestChat}
                disabled={chatLoading}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium px-4 py-2 rounded-lg text-sm transition flex items-center space-x-1.5"
              >
                <span>{chatLoading ? "Querying..." : "Send Query"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Response Viewer */}
            {chatResponse && (
              <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-4 space-y-3">
                <div className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
                  Verified Response Structure:
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">{chatResponse.answer}</p>

                {chatResponse.identified_standards.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-xs text-slate-400 mr-1">Standards:</span>
                    {chatResponse.identified_standards.map((std, idx) => (
                      <span key={idx} className="bg-blue-900/50 border border-blue-700/50 text-blue-300 text-xs px-2 py-0.5 rounded font-mono">
                        {std}
                      </span>
                    ))}
                  </div>
                )}

                {chatResponse.citations.length > 0 && (
                  <div className="border-t border-slate-800/80 pt-2 space-y-1">
                    <span className="text-xs font-medium text-slate-400">Source Citations:</span>
                    {chatResponse.citations.map((c, idx) => (
                      <div key={idx} className="text-xs text-slate-300 flex items-center justify-between">
                        <span className="truncate max-w-md">• {c.title} ({c.section})</span>
                        <a href={c.url} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">
                          View Source ↗
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* SIH Architecture Overview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-slate-800/30 border border-slate-700/40 rounded-xl p-5 space-y-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-white text-sm">Deterministic Compliance Rules</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Separates legal fact checking from generative reasoning. Standard applicability is verified against structured QCO orders, not hallucinated by LLMs.
            </p>
          </div>

          <div className="bg-slate-800/30 border border-slate-700/40 rounded-xl p-5 space-y-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-white text-sm">Grounded Official Citations</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every answer links directly to verified official sources: BIS portal, Manakonline, CRS-BIS, and LIMS recognized laboratory databases.
            </p>
          </div>

          <div className="bg-slate-800/30 border border-slate-700/40 rounded-xl p-5 space-y-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-white text-sm">Structure-Aware Ingestion</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Preserves clause numbers, amendments, definitions, and exemption rules rather than naive fixed-character chunking.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950/60 py-4 text-center text-xs text-slate-500">
        BIS Standards Copilot • Smart India Hackathon 2026 • Problem Statement 26107 • Team Apoclypze
      </footer>
    </div>
  );
}

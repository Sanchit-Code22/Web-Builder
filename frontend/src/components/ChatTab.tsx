"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  ExternalLink,
  Copy,
  Check,
  Trash2,
  Download,
  HelpCircle,
  ArrowRight,
} from "lucide-react";
import { sendChatMessage, ChatResponse, Citation } from "@/lib/api";

interface Message {
  id: string;
  sender: "user" | "copilot";
  content: string;
  responsePayload?: ChatResponse;
  timestamp: string;
}

export const ChatTab: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "msg-welcome",
      sender: "copilot",
      content:
        "Welcome to the **BIS Standards Copilot**. I am an AI-powered regulatory assistant for Indian Standards, Quality Control Orders (QCOs), testing requirements, and licensing services (Scheme-I, CRS, FMCS).\n\nHow can I assist your product compliance today?",
      responsePayload: {
        answer:
          "Welcome to the BIS Standards Copilot. I am an AI-powered regulatory assistant for Indian Standards, Quality Control Orders (QCOs), testing requirements, and licensing services (Scheme-I, CRS, FMCS).",
        citations: [
          {
            title: "Bureau of Indian Standards Official Portal",
            url: "https://www.bis.gov.in/",
            section: "Overview of Conformity Assessment",
            source_date: "Current",
            relevance: "Official Central Authority",
          },
        ],
        identified_standards: [],
        potential_qcos: [],
        next_steps: [
          "Enter your product name (e.g. Electric Geyser, Baby Toys, Laptop Adapter)",
          "Specify if you are an Indian manufacturer or foreign importer",
        ],
        confidence: "high",
        follow_up_questions: [
          "What standard applies to electric geysers?",
          "Are toys under mandatory BIS certification in India?",
          "How to get ISI Mark license under Scheme-I?",
        ],
      },
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (queryText?: string) => {
    const query = (queryText || input).trim();
    if (!query || loading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await sendChatMessage(query);
      const copilotMsg: Message = {
        id: `copilot-${Date.now()}`,
        sender: "copilot",
        content: res.answer,
        responsePayload: res,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, copilotMsg]);
    } catch (err: any) {
      const errorMsg: Message = {
        id: `copilot-${Date.now()}`,
        sender: "copilot",
        content: `Error retrieving official BIS response: ${err.message}. Please verify the backend is running.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadReport = (payload: ChatResponse, title: string) => {
    const reportData = {
      report_title: `BIS Regulatory Guidance Report - ${title}`,
      generated_at: new Date().toISOString(),
      answer: payload.answer,
      identified_standards: payload.identified_standards,
      potential_qcos: payload.potential_qcos,
      next_steps: payload.next_steps,
      citations: payload.citations,
      confidence: payload.confidence,
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BIS_Compliance_Report_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearChat = () => {
    if (confirm("Clear conversation history?")) {
      setMessages([messages[0]]);
    }
  };

  const samplePrompts = [
    "What standard applies to electric geysers?",
    "Are toys under mandatory BIS certification in India?",
    "How to apply for Scheme-I ISI Mark on Manakonline?",
    "What are testing requirements for IT laptops under CRS?",
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-w-5xl mx-auto">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between py-2 border-b border-slate-800 text-xs text-slate-400">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          <span>Grounded RAG Assistant (Prioritizes Verified Indian Standards & Gazette QCOs)</span>
        </div>
        <button
          onClick={clearChat}
          className="flex items-center space-x-1 text-slate-400 hover:text-rose-400 transition"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear History</span>
        </button>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto py-4 space-y-5 pr-1 sm:pr-2">
        {messages.map((m) => {
          const isUser = m.sender === "user";
          const payload = m.responsePayload;

          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-3xl rounded-2xl p-4 sm:p-5 space-y-3.5 ${
                  isUser
                    ? "bg-blue-600 text-white rounded-tr-sm"
                    : "bg-slate-800/80 border border-slate-700/70 text-slate-200 rounded-tl-sm shadow-md"
                }`}
              >
                {/* Header for Copilot Messages */}
                {!isUser && (
                  <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                      <span className="font-semibold text-xs tracking-wider uppercase text-blue-400">
                        Official BIS Guidance
                      </span>
                    </div>

                    {payload && (
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded font-mono uppercase ${
                          payload.confidence === "high"
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : payload.confidence === "medium"
                            ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                            : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                        }`}
                      >
                        Confidence: {payload.confidence}
                      </span>
                    )}
                  </div>
                )}

                {/* Message Body */}
                <div className="text-sm leading-relaxed whitespace-pre-wrap">
                  {m.content}
                </div>

                {/* Identified Standards & Potential QCOs Badges */}
                {payload && (payload.identified_standards.length > 0 || payload.potential_qcos.length > 0) && (
                  <div className="pt-2 border-t border-slate-700/60 space-y-2">
                    {payload.identified_standards.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs text-slate-400 font-medium">Standards:</span>
                        {payload.identified_standards.map((std, i) => (
                          <span
                            key={i}
                            className="bg-blue-900/60 border border-blue-700/50 text-blue-300 font-mono text-xs px-2.5 py-0.5 rounded-md"
                          >
                            {std}
                          </span>
                        ))}
                      </div>
                    )}

                    {payload.potential_qcos.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs text-slate-400 font-medium">Governing QCO:</span>
                        {payload.potential_qcos.map((q, i) => (
                          <span
                            key={i}
                            className="bg-purple-900/50 border border-purple-700/50 text-purple-300 text-xs px-2.5 py-0.5 rounded-md"
                          >
                            {q}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Practical Next Steps Checklist */}
                {payload && payload.next_steps && payload.next_steps.length > 0 && (
                  <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-700/50 space-y-2">
                    <span className="text-xs font-semibold text-slate-300 flex items-center">
                      <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                      Practical Action Plan
                    </span>
                    <ul className="text-xs text-slate-300 space-y-1.5 pl-1">
                      {payload.next_steps.map((step, idx) => (
                        <li key={idx} className="flex items-start space-x-1.5">
                          <span className="text-emerald-400 font-bold">•</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Verified Official Citations */}
                {payload && payload.citations && payload.citations.length > 0 && (
                  <div className="pt-2 border-t border-slate-700/60 space-y-2">
                    <span className="text-xs font-semibold text-slate-400">Official Source Citations:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {payload.citations.map((c, idx) => (
                        <a
                          key={idx}
                          href={c.url}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-slate-900/80 hover:bg-slate-900 border border-slate-700/60 hover:border-blue-500/50 p-2.5 rounded-lg text-xs transition flex flex-col justify-between group"
                        >
                          <div className="flex items-start justify-between">
                            <span className="font-medium text-slate-200 line-clamp-1 group-hover:text-blue-400">
                              {c.title}
                            </span>
                            <ExternalLink className="w-3 h-3 text-slate-400 ml-1 flex-shrink-0" />
                          </div>
                          {c.section && (
                            <span className="text-slate-400 text-[11px] truncate mt-1">
                              Section: {c.section}
                            </span>
                          )}
                          <span className="text-[10px] text-blue-400/80 mt-1">
                            Verified Source • {c.source_date || "Active"}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action buttons (Copy, Download Report) */}
                {!isUser && payload && (
                  <div className="flex items-center justify-between pt-1 text-xs text-slate-400">
                    <span className="text-[11px] text-slate-500">{m.timestamp}</span>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => handleCopy(m.content, m.id)}
                        className="hover:text-white flex items-center space-x-1 transition"
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleDownloadReport(payload, m.content.slice(0, 30))}
                        className="hover:text-blue-400 flex items-center space-x-1 transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export Report</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Follow-up question chips */}
              {!isUser && payload && payload.follow_up_questions && payload.follow_up_questions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2 max-w-3xl">
                  {payload.follow_up_questions.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(q)}
                      className="text-xs bg-slate-800/70 hover:bg-slate-700/80 text-blue-300 hover:text-blue-200 border border-slate-700/70 rounded-full px-3 py-1 transition flex items-center space-x-1"
                    >
                      <span>{q}</span>
                      <ArrowRight className="w-3 h-3 text-blue-400" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center space-x-2 text-xs text-slate-400 bg-slate-800/60 p-3.5 rounded-2xl w-fit border border-slate-700/60">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
            <span>Retrieving official Indian Standards & evaluating QCO mandates...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompt Pills */}
      <div className="py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <span className="text-[11px] text-slate-500 whitespace-nowrap">Try asking:</span>
        {samplePrompts.map((p, i) => (
          <button
            key={i}
            onClick={() => handleSend(p)}
            className="text-[11px] bg-slate-800/50 hover:bg-slate-700/60 text-slate-300 hover:text-white border border-slate-700/50 rounded-lg px-2.5 py-1 whitespace-nowrap transition"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="relative pt-1 pb-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about an Indian Standard, product, QCO, or licensing process..."
            className="flex-1 bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white font-medium p-3 rounded-xl transition shadow-lg shadow-blue-600/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

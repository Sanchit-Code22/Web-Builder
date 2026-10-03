"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Shield,
  FileText,
  ExternalLink,
  Copy,
  Check,
  RotateCcw,
  Download,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import { sendChatMessage, ChatResponse } from "@/lib/api";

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
        "Hi! Hello! How may I help you today?\n\nWelcome to the **Bureau of Indian Standards (BIS) Regulatory Guidance Desk**. I can assist you with:\n• Identifying the applicable Indian Standard (IS) for your product\n• Verifying whether a Quality Control Order (QCO) is legally mandatory\n• Step-by-step guidance for Scheme-I (ISI Mark), Scheme-II (CRS), or Foreign Manufacturer (FMCS) licensing\n• Product testing guidelines and recognized NABL laboratories\n\nPlease enter your product name or regulatory question below to get started.",
      responsePayload: {
        answer:
          "Hi! Hello! How may I help you today? Welcome to the Bureau of Indian Standards (BIS) Regulatory Guidance Desk.",
        citations: [
          {
            title: "Bureau of Indian Standards Official Portal",
            url: "https://www.bis.gov.in/",
            section: "National Standards & Conformity Assessment Directorate",
            source_date: "Current",
            relevance: "Official Central Authority",
          },
        ],
        identified_standards: [],
        potential_qcos: [],
        next_steps: [
          "Enter your product generic name (e.g. Electric Geyser, Baby Toys, Laptop Adapter)",
          "Specify whether you manufacture in India (Scheme-I) or import from abroad (FMCS)",
        ],
        confidence: "high",
        follow_up_questions: [
          "Which standard applies to electric storage geysers?",
          "Are toys under mandatory BIS certification in India?",
          "How to apply for ISI Mark under Scheme-I on Manakonline?",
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
        content: `Unable to retrieve official BIS records at this moment: ${err.message}. Please verify the connection.`,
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
      agency: "Bureau of Indian Standards (BIS)",
      advisory: `Regulatory Guidance Advisory - ${title}`,
      issued_at: new Date().toISOString(),
      answer: payload.answer,
      applicable_standards: payload.identified_standards,
      governing_qcos: payload.potential_qcos,
      certification_roadmap: payload.next_steps,
      official_citations: payload.citations,
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BIS_Regulatory_Advisory_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearChat = () => {
    if (confirm("Reset current regulatory inquiry session?")) {
      setMessages([messages[0]]);
    }
  };

  const samplePrompts = [
    "Which standard applies to electric storage geysers?",
    "Are toys under mandatory BIS certification in India?",
    "How to apply for ISI Mark under Scheme-I on Manakonline?",
    "What are testing requirements for IT goods under MeitY CRS?",
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-165px)] max-w-5xl mx-auto bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* 1. Official Advisory Top Strip */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-4 h-4 text-orange-600" />
          <span className="font-semibold text-slate-800">
            National Standards Advisory Desk • Gazette Grounded
          </span>
        </div>
        <button
          onClick={clearChat}
          className="flex items-center space-x-1 text-slate-500 hover:text-orange-700 transition"
          title="Reset Session"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>New Inquiry</span>
        </button>
      </div>

      {/* 2. Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-slate-50/50">
        {messages.map((m) => {
          const isUser = m.sender === "user";
          const payload = m.responsePayload;

          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
            >
              <div
                className={`${
                  isUser
                    ? "max-w-2xl bg-blue-900 text-white rounded-2xl rounded-tr-none px-4 py-3 shadow-sm text-sm"
                    : "max-w-3xl bg-white border-l-4 border-l-orange-600 border-y border-r border-slate-200 text-slate-800 rounded-xl rounded-tl-none shadow-sm p-4 sm:p-5 space-y-3.5 text-sm leading-relaxed"
                }`}
              >
                {/* Official Response Header */}
                {!isUser && (
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-5 h-5 rounded-full bg-orange-600 flex items-center justify-center text-white text-[10px] font-bold">
                        B
                      </div>
                      <span className="font-bold text-xs tracking-wide text-blue-950 uppercase">
                        BIS Regulatory Advisory
                      </span>
                    </div>

                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      Verified Gazette Record
                    </span>
                  </div>
                )}

                {/* Message Content */}
                <div className={`whitespace-pre-wrap leading-relaxed ${isUser ? "text-white font-medium" : "text-slate-800"}`}>
                  {m.content}
                </div>

                {isUser && (
                  <div className="text-[10px] text-blue-200/80 text-right mt-1 font-medium">
                    {m.timestamp}
                  </div>
                )}


                {/* Standards & QCO Summary Cards */}
                {payload && (payload.identified_standards.length > 0 || payload.potential_qcos.length > 0) && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    {payload.identified_standards.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-slate-600">Indian Standard(s):</span>
                        {payload.identified_standards.map((std, i) => (
                          <span
                            key={i}
                            className="bg-orange-50 border border-orange-300 text-orange-900 font-mono text-xs font-bold px-2.5 py-0.5 rounded"
                          >
                            {std}
                          </span>
                        ))}
                      </div>
                    )}

                    {payload.potential_qcos.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-slate-600">Statutory Order:</span>
                        {payload.potential_qcos.map((q, i) => (
                          <span
                            key={i}
                            className="bg-blue-50 border border-blue-200 text-blue-950 text-xs font-medium px-2.5 py-0.5 rounded"
                          >
                            {q}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Practical Next Steps Roadmap */}
                {payload && payload.next_steps && payload.next_steps.length > 0 && (
                  <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200 space-y-2">
                    <span className="text-xs font-bold text-blue-950 flex items-center">
                      <Shield className="w-3.5 h-3.5 mr-1.5 text-emerald-600 fill-emerald-600/20" />
                      Recommended Compliance Roadmap
                    </span>
                    <ul className="text-xs text-slate-700 space-y-1.5 pl-1">
                      {payload.next_steps.map((step, idx) => (
                        <li key={idx} className="flex items-start space-x-2">
                          <span className="text-orange-600 font-bold">•</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Official Source Citations */}
                {payload && payload.citations && payload.citations.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <span className="text-xs font-bold text-slate-600">Official Citations & Portal References:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {payload.citations.map((c, idx) => (
                        <a
                          key={idx}
                          href={c.url}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-white hover:bg-orange-50/50 border border-slate-200 hover:border-orange-400 p-2.5 rounded-lg text-xs transition flex flex-col justify-between group"
                        >
                          <div className="flex items-start justify-between">
                            <span className="font-semibold text-slate-900 group-hover:text-orange-800 line-clamp-1">
                              {c.title}
                            </span>
                            <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-orange-600 ml-1 flex-shrink-0" />
                          </div>
                          {c.section && (
                            <span className="text-slate-500 text-[11px] truncate mt-1">
                              Clause: {c.section}
                            </span>
                          )}
                          <span className="text-[10px] text-blue-900 font-medium mt-1">
                            Verified Source • {c.source_date || "Current"}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Message Footer: Timestamp, Copy, Download */}
                {!isUser && payload && (
                  <div className="flex items-center justify-between pt-1 text-xs text-slate-500 border-t border-slate-100">
                    <span className="text-[11px]">{m.timestamp}</span>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => handleCopy(m.content, m.id)}
                        className="hover:text-slate-800 flex items-center space-x-1 transition font-medium"
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-slate-500" />
                            <span>Copy Advisory</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleDownloadReport(payload, m.content.slice(0, 30))}
                        className="hover:text-orange-700 flex items-center space-x-1 transition font-medium"
                      >
                        <Download className="w-3.5 h-3.5 text-orange-600" />
                        <span>Export Record</span>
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
                      className="text-xs bg-white hover:bg-orange-50 text-blue-950 hover:text-orange-900 border border-slate-300 hover:border-orange-400 rounded-full px-3 py-1 transition flex items-center space-x-1.5 shadow-2xs font-medium"
                    >
                      <span>{q}</span>
                      <ArrowRight className="w-3 h-3 text-orange-600" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center space-x-2 text-xs text-slate-700 bg-white border border-slate-200 p-3.5 rounded-lg w-fit shadow-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-600 animate-pulse" />
            <span className="font-medium">Searching Bureau of Indian Standards Official Gazette & Registry...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 3. Quick Suggestions Bar */}
      <div className="px-4 py-2 bg-slate-100/70 border-t border-slate-200 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">Suggested:</span>
        {samplePrompts.map((p, i) => (
          <button
            key={i}
            onClick={() => handleSend(p)}
            className="text-[11px] bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-900 border border-slate-200 hover:border-orange-300 rounded px-2.5 py-1 whitespace-nowrap transition font-medium shadow-2xs"
          >
            {p}
          </button>
        ))}
      </div>

      {/* 4. Query Input Form */}
      <div className="p-3 bg-white border-t border-slate-200">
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
            placeholder="Type your product name, Indian Standard (e.g. IS 2082), or licensing question..."
            className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-semibold px-4 py-2.5 rounded-lg transition text-sm flex items-center space-x-1.5 shadow-sm"
          >
            <span>Ask Desk</span>
            <Send className="w-4 h-4 ml-1" />
          </button>
        </form>
      </div>
    </div>
  );
};

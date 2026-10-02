const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export interface Citation {
  title: string;
  url: string;
  section?: string;
  source_date?: string;
  relevance?: string;
}

export interface ChatResponse {
  answer: string;
  citations: Citation[];
  identified_standards: string[];
  potential_qcos: string[];
  next_steps: string[];
  confidence: "high" | "medium" | "low" | "insufficient_evidence";
  follow_up_questions: string[];
}

export interface ComplianceResponse {
  identified_standards: string[];
  potential_qcos: string[];
  certification_scheme?: string | null;
  effective_date?: string | null;
  evidence: Array<{ source?: string; url?: string; note?: string }>;
  confidence: "high" | "medium" | "low" | "insufficient_evidence";
  missing_information: string[];
  next_steps: string[];
}

export interface HealthResponse {
  status: string;
  version: string;
  environment: string;
  database: Record<string, any>;
  services: Record<string, any>;
}

export async function checkBackendHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE_URL}/health`);
  if (!res.ok) {
    throw new Error(`Health check failed: ${res.statusText}`);
  }
  return res.json();
}

export async function sendChatMessage(message: string): Promise<ChatResponse> {
  const res = await fetch(`${API_BASE_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  if (!res.ok) {
    throw new Error(`Chat request failed: ${res.statusText}`);
  }
  return res.json();
}

export async function checkCompliance(productName: string): Promise<ComplianceResponse> {
  const res = await fetch(`${API_BASE_URL}/compliance/check`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ product_name: productName }),
  });
  if (!res.ok) {
    throw new Error(`Compliance check failed: ${res.statusText}`);
  }
  return res.json();
}

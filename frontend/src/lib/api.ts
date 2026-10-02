let API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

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

export interface ComplianceRequest {
  product_name: string;
  manufacturer_location: string;
  intended_market: string;
  product_variant?: string;
  intended_use?: string;
}

export interface ComplianceResponse {
  identified_standards: string[];
  potential_qcos: string[];
  certification_scheme?: string | null;
  effective_date?: string | null;
  evidence: Array<{
    rule_id?: string;
    source?: string;
    url?: string;
    clause?: string;
    effective_date?: string;
    note?: string;
  }>;
  confidence: "high" | "medium" | "low" | "insufficient_evidence";
  missing_information: string[];
  next_steps: string[];
}

export interface SearchResultItem {
  id: string;
  title: string;
  document_type: string;
  source_url: string;
  snippet: string;
  is_number?: string | null;
  qco_number?: string | null;
  publication_date?: string | null;
  effective_date?: string | null;
  score: number;
}

export interface SearchResponse {
  query: string;
  total_results: number;
  results: SearchResultItem[];
}

export interface SourceItem {
  id: string;
  name: string;
  base_url: string;
  source_type: string;
  description?: string | null;
  last_synced_at?: string | null;
  sync_status: string;
  documents_count: number;
}

export interface IngestionStatusResponse {
  active_jobs: number;
  last_sync_timestamp?: string | null;
  total_documents_ingested: number;
  total_chunks_indexed: number;
  connectors: Array<Record<string, any>>;
  status: string;
}

export interface HealthResponse {
  status: string;
  version: string;
  environment: string;
  database: Record<string, any>;
  services: Record<string, any>;
}

async function fetchWithFallback(endpoint: string, options: RequestInit = {}): Promise<Response> {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, options);
    return res;
  } catch (err) {
    // If localhost failed (common on macOS due to IPv6 ::1 vs IPv4 127.0.0.1 mismatch), retry with 127.0.0.1
    if (API_BASE_URL.includes("localhost")) {
      const altBase = API_BASE_URL.replace("localhost", "127.0.0.1");
      try {
        const altRes = await fetch(`${altBase}${endpoint}`, options);
        API_BASE_URL = altBase;
        return altRes;
      } catch {
        // Fall back to original error
      }
    } else if (API_BASE_URL.includes("127.0.0.1")) {
      const altBase = API_BASE_URL.replace("127.0.0.1", "localhost");
      try {
        const altRes = await fetch(`${altBase}${endpoint}`, options);
        API_BASE_URL = altBase;
        return altRes;
      } catch {
        // Fall back to original error
      }
    }
    throw err;
  }
}

export async function checkBackendHealth(): Promise<HealthResponse> {
  const res = await fetchWithFallback("/health", { cache: "no-store" });
  if (!res.ok) throw new Error(`Health check failed: ${res.statusText}`);
  return res.json();
}

export async function sendChatMessage(
  message: string,
  conversationId?: string,
  productCategory?: string
): Promise<ChatResponse> {
  const res = await fetchWithFallback("/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      conversation_id: conversationId,
      product_category: productCategory,
    }),
  });
  if (!res.ok) throw new Error(`Chat request failed: ${res.statusText}`);
  return res.json();
}

export async function checkCompliance(req: ComplianceRequest): Promise<ComplianceResponse> {
  const res = await fetchWithFallback("/compliance/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) throw new Error(`Compliance check failed: ${res.statusText}`);
  return res.json();
}

export async function searchStandards(
  query: string,
  productCategory?: string,
  topK: number = 8
): Promise<SearchResponse> {
  const res = await fetchWithFallback("/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query,
      product_category: productCategory,
      top_k: topK,
    }),
  });
  if (!res.ok) throw new Error(`Search failed: ${res.statusText}`);
  return res.json();
}

export async function fetchSources(): Promise<{ sources: SourceItem[] }> {
  const res = await fetchWithFallback("/sources");
  if (!res.ok) throw new Error(`Sources request failed: ${res.statusText}`);
  return res.json();
}

export async function fetchQCOs(): Promise<any[]> {
  const res = await fetchWithFallback("/qcos");
  if (!res.ok) throw new Error(`QCOs request failed: ${res.statusText}`);
  return res.json();
}

export async function fetchIngestionStatus(): Promise<IngestionStatusResponse> {
  const res = await fetchWithFallback("/admin/ingestion-status");
  if (!res.ok) throw new Error(`Ingestion status failed: ${res.statusText}`);
  return res.json();
}

export async function triggerIngestion(sourceId: string = "src-all"): Promise<any> {
  const res = await fetchWithFallback("/admin/ingest", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ source_id: sourceId }),
  });
  if (!res.ok) throw new Error(`Ingest trigger failed: ${res.statusText}`);
  return res.json();
}

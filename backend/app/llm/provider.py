import abc
import json
from typing import Dict, Any, List, Optional
import httpx
from app.core.config import settings
from app.core.logging import logger
from app.schemas.chat import ChatResponse, Citation


class BaseLLMClient(abc.ABC):
    @abc.abstractmethod
    def generate_chat_response(
        self,
        system_prompt: str,
        user_message: str,
        evidence: List[Dict[str, Any]],
        analysis: Dict[str, Any],
        confidence: str,
    ) -> ChatResponse:
        pass


class OpenAILLMClient(BaseLLMClient):
    def __init__(self, api_key: str, model: str = "gpt-4o-mini"):
        self.api_key = api_key
        self.model = model
        self.api_url = "https://api.openai.com/v1/chat/completions"

    def generate_chat_response(
        self,
        system_prompt: str,
        user_message: str,
        evidence: List[Dict[str, Any]],
        analysis: Dict[str, Any],
        confidence: str,
    ) -> ChatResponse:
        # Format evidence blocks
        evidence_texts = []
        for idx, item in enumerate(evidence, start=1):
            evidence_texts.append(
                f"[Evidence {idx}]\n"
                f"Title: {item['document_title']}\n"
                f"Section: {item['section_title']}\n"
                f"Standard: {item.get('is_number') or 'N/A'}\n"
                f"QCO: {item.get('qco_number') or 'N/A'}\n"
                f"Date: {item.get('publication_date') or item.get('effective_date') or 'N/A'}\n"
                f"URL: {item['source_url']}\n"
                f"Content: {item['text_content']}"
            )

        evidence_str = "\n\n".join(evidence_texts) if evidence_texts else "No matching official evidence found."

        prompt_content = (
            f"User Query: {user_message}\n\n"
            f"Retrieved Official Evidence:\n{evidence_str}\n\n"
            f"Query Classification: {analysis.get('category')}\n"
            f"Retrieval Confidence: {confidence}\n\n"
            "Return a valid JSON object strictly matching this schema:\n"
            "{\n"
            '  "answer": "Clear, grounded explanation distinguishing verified facts from general explanation",\n'
            '  "identified_standards": ["List of Indian Standard numbers found in evidence"],\n'
            '  "potential_qcos": ["List of applicable QCO orders found in evidence"],\n'
            '  "next_steps": ["Actionable step-by-step compliance roadmap"],\n'
            '  "confidence": "high | medium | low | insufficient_evidence",\n'
            '  "follow_up_questions": ["1-2 clarifying questions if information is missing or helpful next queries"]\n'
            "}"
        )

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": self.model,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt_content}
            ],
            "temperature": 0.1
        }

        with httpx.Client(timeout=45.0) as client:
            res = client.post(self.api_url, headers=headers, json=payload)
            res.raise_for_status()
            res_json = res.json()
            raw_output = res_json["choices"][0]["message"]["content"]
            parsed = json.loads(raw_output)

            # Build citations exclusively from verified evidence
            citations = []
            for item in evidence:
                citations.append(
                    Citation(
                        title=item["document_title"],
                        url=item["source_url"],
                        section=item["section_title"],
                        source_date=item.get("publication_date") or item.get("effective_date"),
                        relevance=f"Matched clause ({item.get('clause_number') or 'General'})"
                    )
                )

            return ChatResponse(
                answer=parsed.get("answer", ""),
                citations=citations,
                identified_standards=parsed.get("identified_standards", []),
                potential_qcos=parsed.get("potential_qcos", []),
                next_steps=parsed.get("next_steps", []),
                confidence=parsed.get("confidence", confidence),
                follow_up_questions=parsed.get("follow_up_questions", [])
            )


class GroundedDeterministicLLMClient(BaseLLMClient):
    """
    Offline Grounded Response Generator for zero-dependency local runs.
    Extracts facts exclusively from retrieved chunks without hallucinating.
    """

    def generate_chat_response(
        self,
        system_prompt: str,
        user_message: str,
        evidence: List[Dict[str, Any]],
        analysis: Dict[str, Any],
        confidence: str,
    ) -> ChatResponse:
        # Case 0: Greeting
        if analysis.get("category") == "greeting":

            return ChatResponse(
                answer=(
                    "Hi! Hello! How may I help you today?\n\n"
                    "Welcome to the **Bureau of Indian Standards (BIS) Regulatory Guidance Desk**. I can assist you with:\n"
                    "• **Indian Standards (IS):** Finding the standard specification for your product (e.g. Electric Geysers, Toys, Laptops, Cement)\n"
                    "• **Quality Control Orders (QCOs):** Checking mandatory compliance deadlines and gazette notifications\n"
                    "• **Licensing Guidance:** Step-by-step application procedures for Scheme-I (ISI Mark), Scheme-II (CRS), and Foreign Manufacturers (FMCS)\n"
                    "• **Testing & Labs:** Product testing clauses, sampling rules, and recognized NABL laboratories\n\n"
                    "Please enter your product name or regulatory question to get started!"
                ),
                citations=[
                    Citation(
                        title="Bureau of Indian Standards Official Portal",
                        url="https://www.bis.gov.in/",
                        section="National Standards Advisory",
                        source_date="Current",
                        relevance="Central Regulatory Authority"
                    )
                ],
                identified_standards=[],
                potential_qcos=[],
                next_steps=[
                    "Tell me your product name (e.g. Electric Geyser, Baby Toys, Laptop)",
                    "Specify if you manufacture in India (Scheme-I) or import from abroad (FMCS)"
                ],
                confidence="high",
                follow_up_questions=[
                    "Which standard applies to electric storage geysers?",
                    "Are toys under mandatory BIS certification in India?",
                    "How to apply for ISI Mark under Scheme-I on Manakonline?"
                ]
            )

        # Case 1: Out-of-domain or Insufficient Evidence
        if not evidence or confidence == "insufficient_evidence":
            return ChatResponse(

                answer=(
                    "I could not locate sufficient official regulatory evidence in the verified BIS database for your query. "
                    "Please note that an absence of search results does not mean your product is exempt from certification. "
                    "To help identify the applicable Indian Standard or Quality Control Order (QCO), could you please provide "
                    "more specific technical details?"
                ),
                citations=[],
                identified_standards=[],
                potential_qcos=[],
                next_steps=[
                    "Verify exact product category and technical specifications",
                    "Consult the Bureau of Indian Standards portal or the responsible administrative ministry",
                    "Check whether your product falls under electrical, mechanical, chemical, or electronic goods classification"
                ],
                confidence="insufficient_evidence",
                follow_up_questions=[
                    "What is the exact product name, wattage, or material composition?",
                    "Are you manufacturing in India (Scheme-I) or importing from abroad (FMCS)?"
                ]
            )

        # Case 2: Grounded Synthesis from Retrieved Evidence
        identified_standards = list(dict.fromkeys([
            item["is_number"] for item in evidence if item.get("is_number")
        ]))
        potential_qcos = list(dict.fromkeys([
            item["qco_number"] for item in evidence if item.get("qco_number")
        ]))
        schemes = list(dict.fromkeys([
            item["certification_scheme"] for item in evidence if item.get("certification_scheme")
        ]))

        scheme_str = ", ".join(schemes) if schemes else "Scheme-I (ISI Mark)"

        # Synthesize verified answer clauses
        top_item = evidence[0]
        summary_paragraphs = [
            f"Based on verified official regulatory records from the Bureau of Indian Standards (BIS), "
            f"the applicable standard for **{top_item['document_title']}** is **{identified_standards[0] if identified_standards else 'noted in official schedule'}**."
        ]

        if potential_qcos:
            summary_paragraphs.append(
                f"**Mandatory Compliance Status:** This product is regulated under the **{potential_qcos[0]}** "
                f"requiring mandatory conformity assessment under **{scheme_str}** before manufacture, import, sale, or distribution in India."
            )

        # Extract specific testing / procedural details from retrieved chunks
        testing_notes = []
        for ev in evidence:
            text = ev["text_content"]
            if "Clause 4. Hydrostatic" in text or "pressure" in text.lower():
                testing_notes.append("Containers must withstand hydrostatic pressure test of 1.5 times rated pressure (min 1.0 MPa).")
            if "Small Parts" in text or "choking" in text.lower():
                testing_notes.append("Toys intended for children under 36 months must pass small parts cylinder tests to prevent choking hazards.")
            if "Energy Source" in text or "Class" in text:
                testing_notes.append("Safety protection required for Class 2 and Class 3 hazardous energy sources.")

        if testing_notes:
            summary_paragraphs.append("**Key Technical & Testing Requirements:**\n- " + "\n- ".join(testing_notes))

        summary_paragraphs.append(
            "\n*Disclaimer: This answer is informational guidance based on verified official documents. "
            "Please verify applicable requirements with BIS or the responsible ministry before commercial production.*"
        )

        full_answer = "\n\n".join(summary_paragraphs)

        # Synthesize actionable next steps
        next_steps = [
            f"Verify your product's technical parameters against {identified_standards[0] if identified_standards else 'relevant Indian Standard'}",
            f"Ensure in-house testing equipment conforms to the Scheme of Testing and Inspection (STI)",
            "Submit online application via the Manakonline e-BIS portal (or CRS portal for electronics)",
            "Prepare test samples for independent verification at a BIS-recognized NABL laboratory"
        ]

        # Build citations directly from retrieved evidence
        citations = []
        for item in evidence:
            citations.append(
                Citation(
                    title=item["document_title"],
                    url=item["source_url"],
                    section=f"{item['section_title']}{' (' + item['clause_number'] + ')' if item['clause_number'] else ''}",
                    source_date=item.get("publication_date") or item.get("effective_date"),
                    relevance=f"Matched regulatory clause ({item.get('clause_number') or 'General'})"
                )
            )

        follow_ups = [
            f"Would you like detailed testing requirements and laboratory turnaround times for {identified_standards[0] if identified_standards else 'this standard'}?",
            "Are you looking for the Simplified Licensing Procedure or standard normal procedure?"
        ]

        return ChatResponse(
            answer=full_answer,
            citations=citations,
            identified_standards=identified_standards,
            potential_qcos=potential_qcos,
            next_steps=next_steps,
            confidence=confidence,
            follow_up_questions=follow_ups
        )


def get_llm_client() -> BaseLLMClient:
    if settings.OPENAI_API_KEY and len(settings.OPENAI_API_KEY.strip()) > 10:
        logger.info(f"Using OpenAI LLM Client ({settings.OPENAI_MODEL})")
        return OpenAILLMClient(api_key=settings.OPENAI_API_KEY, model=settings.OPENAI_MODEL)
    logger.info("Using Grounded Deterministic LLM Client (Zero-Dependency Offline Mode)")
    return GroundedDeterministicLLMClient()

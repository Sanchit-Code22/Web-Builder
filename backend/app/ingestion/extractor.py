import io
from typing import Dict, Any, List, Tuple
from bs4 import BeautifulSoup
import fitz  # PyMuPDF
from app.ingestion.cleaner import clean_text
from app.core.logging import logger


class DocumentExtractor:
    """
    Extracts text, headings, and table structures from HTML and PDF documents.
    Preserves structural relationships for regulatory RAG.
    """

    @staticmethod
    def extract_from_html(html_content: str, base_url: str = "") -> Dict[str, Any]:
        soup = BeautifulSoup(html_content, "html.parser")

        # Remove scripts, styles, navbars, and footers that contain navigation boilerplate
        for tag in soup(["script", "style", "nav", "footer", "header", "noscript", "aside"]):
            tag.decompose()

        title = ""
        if soup.title and soup.title.string:
            title = soup.title.string.strip()
        elif soup.find("h1"):
            title = soup.find("h1").get_text(strip=True)

        # Convert tables to structured Markdown tables to preserve row/column semantics
        tables_markdown = []
        for tbl in soup.find_all("table"):
            rows = tbl.find_all("tr")
            if not rows:
                continue

            md_rows = []
            header_cols = [c.get_text(strip=True).replace("\n", " ") for c in rows[0].find_all(["th", "td"])]
            if header_cols:
                md_rows.append("| " + " | ".join(header_cols) + " |")
                md_rows.append("| " + " | ".join(["---"] * len(header_cols)) + " |")

            for r in rows[1:]:
                cols = [c.get_text(strip=True).replace("\n", " ") for c in r.find_all(["td", "th"])]
                if any(cols):
                    # Pad columns if row length differs
                    while len(cols) < len(header_cols):
                        cols.append("")
                    md_rows.append("| " + " | ".join(cols[:len(header_cols)]) + " |")

            table_md_text = "\n".join(md_rows)
            tables_markdown.append(table_md_text)
            # Replace the HTML table with its markdown representation in the DOM
            tbl.replace_with(f"\n\n{table_md_text}\n\n")

        raw_text = soup.get_text(separator="\n")
        cleaned_text = clean_text(raw_text)

        return {
            "title": title,
            "text": cleaned_text,
            "tables": tables_markdown,
            "source_type": "html",
        }

    @staticmethod
    def extract_from_pdf(pdf_bytes: bytes, source_url: str = "") -> Dict[str, Any]:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        pages_text: List[str] = []
        is_scanned = True
        total_chars = 0

        for page_idx in range(len(doc)):
            page = doc[page_idx]
            page_text = page.get_text("text")
            cleaned_page = clean_text(page_text)
            pages_text.append(f"--- [Page {page_idx + 1}] ---\n{cleaned_page}")
            total_chars += len(cleaned_page)

        doc.close()

        # If text content is very sparse across multiple pages, mark as likely scanned
        if len(pages_text) > 0 and (total_chars / len(pages_text)) > 50:
            is_scanned = False

        full_text = "\n\n".join(pages_text)
        doc_title = f"Official BIS Document ({source_url.split('/')[-1] if '/' in source_url else 'Notice'})"

        return {
            "title": doc_title,
            "text": full_text,
            "total_pages": len(pages_text),
            "is_scanned": is_scanned,
            "ocr_required": is_scanned,
            "source_type": "pdf",
        }

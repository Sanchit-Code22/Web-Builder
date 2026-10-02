import re
import unicodedata


def clean_text(text: str) -> str:
    """
    Clean and normalize raw text:
    - Normalizes Unicode characters (NFKC)
    - Replaces non-breaking spaces and irregular whitespace
    - Preserves newlines needed for clause/section identification
    - Strips leading/trailing noise
    """
    if not text:
        return ""

    # Normalize unicode (ligatures, accents, smart quotes)
    text = unicodedata.normalize("NFKC", text)

    # Standardize quotation marks and dashes
    text = text.replace("“", '"').replace("”", '"').replace("‘", "'").replace("’", "'")
    text = text.replace("—", "-").replace("–", "-")

    # Replace non-breaking spaces
    text = text.replace("\xa0", " ").replace("\t", "    ")

    # Remove excessive blank lines (more than 2 consecutive newlines)
    text = re.sub(r"\n\s*\n\s*\n+", "\n\n", text)

    # Clean trailing spaces from each line
    lines = [line.strip() for line in text.split("\n")]
    cleaned = "\n".join(lines)

    return cleaned.strip()


def extract_dates(text: str) -> list:
    """Extract standard date patterns (e.g., '01 January 2021', '15.01.2020', '2023-10-15')."""
    date_patterns = [
        r"\b\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}\b",
        r"\b\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\b",
        r"\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\b"
    ]
    matches = []
    for pat in date_patterns:
        found = re.findall(pat, text, flags=re.IGNORECASE)
        matches.extend(found)
    return list(dict.fromkeys(matches))


def extract_is_numbers(text: str) -> list:
    """Extract Indian Standard numbers like IS 2082:1993, IS/IEC 62368-1, IS 9873 (Part 1), IS 302-2-21."""
    pattern = r"\bIS(?:/IEC)?\s+\d{3,5}(?:-\d+)*(?:\s*(?:\([^)]+\)|Part\s*\d+))?(?::\d{4})?\b"
    matches = re.findall(pattern, text, flags=re.IGNORECASE)
    return list(dict.fromkeys([m.strip() for m in matches]))



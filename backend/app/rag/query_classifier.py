import re
from typing import Dict, Any, List, Optional
from app.ingestion.cleaner import extract_is_numbers

# Domain Synonym Expansion dictionary
DOMAIN_SYNONYMS = {
    "geyser": ["geyser", "geysers", "water heater", "water heaters", "stationary storage electric water heater", "IS 2082"],
    "geysers": ["geyser", "geysers", "water heater", "water heaters", "stationary storage electric water heater", "IS 2082"],
    "heater": ["heater", "heaters", "water heater", "geyser", "IS 2082"],
    "heaters": ["heater", "heaters", "water heater", "geyser", "IS 2082"],
    "water heater": ["water heater", "water heaters", "geyser", "geysers", "immersion heater", "IS 2082", "IS 302-2-21"],
    "toy": ["toy", "toys", "children", "play", "IS 9873", "IS 15644"],
    "toys": ["toy", "toys", "children", "play", "IS 9873", "IS 15644"],
    "doll": ["doll", "dolls", "toys", "IS 9873"],
    "laptop": ["laptop", "laptops", "notebook", "tablet", "IS 13252", "IS/IEC 62368-1"],
    "laptops": ["laptop", "laptops", "notebook", "tablet", "IS 13252", "IS/IEC 62368-1"],
    "tablet": ["tablet", "tablets", "laptop", "IS 13252", "IS/IEC 62368-1"],
    "charger": ["charger", "chargers", "power adapter", "power supply", "IS 13252"],
    "adapter": ["adapter", "adapters", "power adapter", "charger", "IS 13252"],
    "cement": ["cement", "portland", "pozzolana", "IS 12330", "IS 1489"],
    "steel": ["steel", "rebar", "reinforcement", "IS 1786"],
    "helmet": ["helmet", "helmets", "two-wheeler headgear", "IS 4151"],
}

OUT_OF_DOMAIN_PATTERNS = [
    r"\b(?:cricket|football|movie|song|actor|recipe|weather|horoscope|bitcoin|crypto|capital\s+(?:city|of)|president\s+of|prime\s+minister|who\s+won|joke|riddle|poem)\b"
]



class QueryAnalysis:
    def __init__(
        self,
        raw_query: str,
        category: str,
        extracted_is_numbers: List[str],
        expanded_terms: List[str],
        filters: Dict[str, Any],
        is_exact_lookup: bool = False,
    ):
        self.raw_query = raw_query
        self.category = category
        self.extracted_is_numbers = extracted_is_numbers
        self.expanded_terms = expanded_terms
        self.filters = filters
        self.is_exact_lookup = is_exact_lookup


class QueryClassifier:
    """
    Analyzes, classifies, and expands user queries into structured search intents.
    Prioritizes exact regulatory identifiers over generic semantic search.
    """

    @classmethod
    def analyze_query(cls, query: str) -> QueryAnalysis:
        q_lower = query.lower().strip()
        is_nums = extract_is_numbers(query)

        # 1. Exact standard number lookup
        if is_nums:
            return QueryAnalysis(
                raw_query=query,
                category="exact_standard_lookup",
                extracted_is_numbers=is_nums,
                expanded_terms=is_nums,
                filters={"is_number": is_nums[0]},
                is_exact_lookup=True
            )

        # 2. Check for conversational greetings
        greeting_words = {"hi", "hello", "hey", "namaste", "namaskar", "good morning", "good afternoon", "good evening", "how are you", "help"}
        cleaned_no_punct = q_lower.strip("?.,!;:\"'()[]{}")
        if cleaned_no_punct in greeting_words or any(q_lower.startswith(g) for g in ["hi ", "hello ", "hey ", "namaste "]):
            return QueryAnalysis(
                raw_query=query,
                category="greeting",
                extracted_is_numbers=[],
                expanded_terms=[],
                filters={},
                is_exact_lookup=False
            )

        # 3. Check for out-of-domain queries
        for pat in OUT_OF_DOMAIN_PATTERNS:
            if re.search(pat, q_lower):

                return QueryAnalysis(
                    raw_query=query,
                    category="out_of_domain",
                    extracted_is_numbers=[],
                    expanded_terms=[query],
                    filters={},
                    is_exact_lookup=False
                )

        # 3. Check for Testing and Laboratory requirements
        if any(k in q_lower for k in ["test", "testing", "lab", "laboratory", "nabl", "lims", "sampling", "pressure test", "drop test"]):
            category = "testing_requirements"
            doc_filter = "testing_manual"
        # 4. Check for QCO applicability & legal mandate
        elif any(k in q_lower for k in ["mandatory", "qco", "compulsory", "effective date", "enforced", "order", "notification"]):
            category = "qco_applicability"
            doc_filter = "quality_control_order"
        # 5. Check for Certification / Licensing guidance
        elif any(k in q_lower for k in ["how to apply", "license", "licence", "scheme", "manakonline", "process", "fees", "fee", "isi mark", "crs"]):
            category = "certification_guidance"
            doc_filter = "certification_scheme_manual"
        # 6. General BIS questions
        elif any(k in q_lower for k in ["what is bis", "about bis", "bureau of indian standards", "headquarters", "dg"]):
            category = "general_bis"
            doc_filter = None
        else:
            category = "product_name_lookup"
            doc_filter = None

        # Build expanded terms with punctuation stripped
        cleaned_words = [t.strip("?.,!;:\"'()[]{}") for t in q_lower.split()]
        tokens = [t for t in cleaned_words if len(t) > 2]
        expanded = set(tokens)
        detected_category = None

        for t in tokens:
            if t in DOMAIN_SYNONYMS:
                for syn in DOMAIN_SYNONYMS[t]:
                    expanded.add(syn.lower())
                if t in ["geyser", "water heater"]:
                    detected_category = "Domestic Electrical Appliances"
                elif t in ["toy", "doll"]:
                    detected_category = "Toys and Children Products"
                elif t in ["laptop", "tablet", "charger", "adapter"]:
                    detected_category = "Electronics & IT Goods"
                elif t in ["cement", "portland", "pozzolana"]:
                    detected_category = "Cement and Concrete"


        filters = {}
        # Apply category filter if recognized
        if detected_category:
            filters["product_category"] = detected_category

        return QueryAnalysis(
            raw_query=query,
            category=category,
            extracted_is_numbers=is_nums,
            expanded_terms=list(expanded),
            filters=filters,
            is_exact_lookup=False
        )

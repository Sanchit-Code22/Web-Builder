from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.chat import ChatRequest, ChatResponse, Citation

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
def chat_endpoint(request: ChatRequest, db: Session = Depends(get_db)):
    """
    BIS Standards Conversational AI Assistant Endpoint.
    Translates user query into grounded Indian Standards & BIS regulatory guidance.
    """
    # Skeleton implementation for Milestone 1 - returns structured format with official baseline guidance
    query_lower = request.message.lower()
    
    if "geyser" in query_lower or "water heater" in query_lower:
        return ChatResponse(
            answer="Electric immersion water heaters and stationary storage water heaters (geysers) are regulated under mandatory BIS certification under the Electrical Appliances (Quality Control) Order. The applicable Indian Standard for stationary storage type electric water heaters is IS 2082:1993 / IS 302-2-21.",
            citations=[
                Citation(
                    title="Electrical Appliances (Quality Control) Order",
                    url="https://www.bis.gov.in/product-certification/products-under-compulsory-certification/",
                    section="Schedule I - Domestic Electrical Appliances",
                    source_date="2023",
                    relevance="Mandatory QCO requiring ISI mark"
                ),
                Citation(
                    title="IS 2082:1993 - Stationary Storage Type Electric Water Heaters",
                    url="https://standards.bis.gov.in/",
                    section="Clause 4: Safety & Performance Requirements",
                    source_date="1993 (Reaffirmed 2020)",
                    relevance="Primary Indian Standard"
                )
            ],
            identified_standards=["IS 2082:1993", "IS 302-2-21"],
            potential_qcos=["Electrical Appliances (Quality Control) Order"],
            next_steps=[
                "Confirm product capacity and specifications against IS 2082",
                "Ensure in-house testing facility conforms to Scheme-I (ISI Mark) guidelines",
                "Apply online via Manakonline portal for Grant of License"
            ],
            confidence="high",
            follow_up_questions=[
                "Is your water heater a storage type (geyser) or an instantaneous type?",
                "Are you manufacturing in India or importing from abroad?"
            ]
        )

    return ChatResponse(
        answer="Welcome to BIS Standards Copilot. I can assist you with Indian Standards (IS numbers), Quality Control Orders (QCOs), testing requirements, and BIS licensing procedures (Scheme-I, CRS, FMCS). Please specify your product name or standard number.",
        citations=[
            Citation(
                title="Bureau of Indian Standards Official Portal",
                url="https://www.bis.gov.in/",
                section="Overview of Conformity Assessment",
                source_date="2026",
                relevance="General official reference"
            )
        ],
        identified_standards=[],
        potential_qcos=[],
        next_steps=[
            "Provide the specific product name or Indian Standard number",
            "State whether you are an Indian manufacturer or foreign importer"
        ],
        confidence="high",
        follow_up_questions=[
            "What product would you like to verify for BIS compliance?",
            "Do you have a specific IS standard number (e.g., IS 2082, IS 9873)?"
        ]
    )

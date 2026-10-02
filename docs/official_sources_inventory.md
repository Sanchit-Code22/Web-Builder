# Official BIS Sources Inventory & Access Methodology

**Project:** BIS Standards Copilot  
**Competition:** Smart India Hackathon 2026 (Problem Statement ID: 26107)  
**Team:** Apoclypze (Team ID: 176783)  
**Verification Date:** October 2026

---

## 1. Discovered Official Sources & Endpoints

| Source / Portal | Base URL | Discovered Public Endpoint / Catalog | Permitted Access Method | Primary Regulatory Data | Limitations & Mitigations |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BIS Official Portal** | `https://www.bis.gov.in/` | `/product-certification/products-under-compulsory-certification/scheme-1/?lang=en` | Public HTTP GET with standard user-agent & language cookie | 909+ products under mandatory ISI mark, applicable IS numbers, QCO notification dates | HTML table format; requires structure-aware parsing and normalized standard numbers. |
| **BIS CRS Portal** | `https://www.bis.gov.in/` | `/product-certification/products-under-compulsory-certification/scheme-ii-registration-scheme/?lang=en` | Public HTTP GET | 67+ IT & Electronics categories under Compulsory Registration Scheme (CRS) | Covers MeitY orders; requires mapping IEC/IS standards to consumer goods. |
| **Upcoming QCOs Catalog** | `https://www.bis.gov.in/` | `/upcoming-qcos-notified-and-due-for-implementation/?lang=en` | Public HTTP GET | 120+ upcoming QCOs, issuing ministries (DPIIT, MoHI, MeitY), and future enforcement dates | Enforcement dates are updated periodically by ministries; requires freshness tracking. |
| **Know Your Standards** | `https://standards.bis.gov.in/` | `https://standards.bis.gov.in/` | Public catalog search & gazette notices | Standard numbers, reaffirmation dates, amendments | Full standard text is copyrighted; public metadata, scope, and titles are permitted for RAG. |
| **Manakonline Portal** | `https://www.manakonline.in/` | `https://www.manakonline.in/` | Public procedural manuals & fee schedules | Step-by-step Scheme-I licensing flow, application forms, simplified procedure | Requires public documentation parsing; transactional portals require user credentials. |
| **BIS LIMS** | `https://lims.bis.gov.in/` | `https://lims.bis.gov.in/` & Lab Recognition Scheme (LRS 2020) | Public LRS PDFs & laboratory directories | Testing parameters, NABL recognized labs, sampling procedures, testing scope | Dynamic search forms; official PDF guidelines are ingested and indexed. |

---

## 2. API & Data Access Governance Principles

1. **Adherence to Robots.txt & Terms of Service**:
   - `bis.gov.in/robots.txt` was inspected and verified to permit public crawling of regulatory notices.
   - All connectors enforce a rate limit delay (minimum 1.0s between requests) and respect server load.
2. **No Authentication Bypass or CAPTCHA Breaking**:
   - No private endpoints, login sessions, or credentials are used. Ingestion strictly processes published, official, public gazette notifications and product tables.
3. **Cryptographic Content Hashing (SHA-256)**:
   - Every fetched record is hashed. Existing records are skipped to prevent redundant database writes.
   - If an official gazette amends a standard, a new version is created while preserving historical audit trails.
4. **Offline & Air-gapped Fallback**:
   - A verified offline seed snapshot of the regulatory catalog is bundled into the system so that the Copilot remains fully operational during offline evaluations or network outages.

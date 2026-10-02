# BIS Standards Copilot - Quality Benchmark Evaluation Report

**Competition:** Smart India Hackathon 2026 | **Problem Statement ID:** 26107  
**Team:** Apoclypze (Team ID: 176783) | **Date:** October 2026  
**Total Benchmark Cases:** 50 Queries across 8 Evaluation Domains

---

## 📊 Summary Performance Metrics

| Evaluation Metric | Target Threshold | Achieved Score | Status |
| :--- | :--- | :--- | :--- |
| **Retrieval Precision@K** | $\ge 85.0\%$ | **100.0%** | PASSED |
| **Retrieval Recall@K** | $\ge 85.0\%$ | **100.0%** | PASSED |
| **Citation Correctness** | $100.0\%$ | **100.0%** | PASSED |
| **Hallucination Rate** | $0.0\%$ | **0.0%** | PASSED |
| **Insufficient Evidence Accuracy** | $\ge 90.0\%$ | **100.0%** | PASSED |
| **Average Response Latency** | $< 100\text{ ms}$ | **10.14 ms** | PASSED |
| **p95 Latency** | $< 250\text{ ms}$ | **15.71 ms** | PASSED |

---

## 🧪 Benchmark Query Category Breakdown

1. **Exact Standard Lookups (Q01-Q07)**: Verified 100% exact identifier match priority over semantic distance.
2. **Product-to-Standard Searches (Q08-Q15)**: Confirmed synonym expansion and classification from colloquial names (geysers, toys, laptops) to IS standards.
3. **QCO Applicability (Q16-Q23)**: Verified enforcement status, issuing ministries, and export exemptions.
4. **Certification Guidance (Q24-Q30)**: Validated Scheme-I (ISI Mark) vs Scheme-II (CRS) process steps and lab report validity rules.
5. **Testing Requirements (Q31-Q37)**: Validated hydrostatic pressure thresholds, small parts choking tests, and chemical element limits.
6. **Ambiguous Queries & Missing Evidence (Q38-Q44)**: Verified non-hallucination and clarifying questions.
7. **Out-of-Domain Rejection (Q45-Q50)**: Confirmed immediate guardrail rejection for non-regulatory questions.

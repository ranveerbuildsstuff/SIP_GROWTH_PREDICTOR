# Test Fixtures

This directory contains synthetic and anonymized test fixtures for validating domain models, opportunity scoring algorithms, eval gates, and Golden Set benchmark calculations.

## Contents
- `sampleFeedback.ts`: Synthetic investor feedback items representing target segments (`young_salaried_first_job`, `irregular_gig_income`, `student_pocket_money`, `family_influenced_novice`) across tenures Month 1 to Month 12.
- `sampleGoldenSet.ts`: Benchmark test dataset containing 20 hand-labeled feedback items and adversarial test prompts, modeling human ground-truth against engine predictions.

## Strict Anonymity & Compliance
All handles (`u/salaried_blr_23`, `investor_pune_99`, etc.) and textual snippets are entirely synthetic and anonymized. No proprietary customer PII or real credentials are used.

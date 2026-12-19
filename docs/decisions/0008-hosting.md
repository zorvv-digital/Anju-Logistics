---
title: "0008: Free hosting"
decision: mixed
updated: 2026-12-19
---

# 0008: Free hosting

> Up: [Decisions](README.md) · Related: [Open questions](../open-questions.md)

- `[CONFIRMED]` The app is hosted on free services, as it is a very basic app (Ashwin, 2026-12-16, Q20).
- `[PROPOSED]` Supabase free plan for the PostgreSQL database, and Cloudflare Pages for the frontend. Proposed by Claude. Hosting for the FastAPI backend and the login method are not chosen yet.
- Supabase's free plan is understood to pause after about a week without use and to have no automatic backups. Check its current limits and plan a scheduled backup.

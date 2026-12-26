# Project Context — Polish OKI 2027 Simulator & AI Assistant

## Goal

Build an educational Polish OKI (Osobiste Konto Inwestycyjne) 2027 tax simulator and AI scenario explainer based on the Act of 3 July 2026 (`Dz.U. 2026 poz. 1098`, effective Jan 1, 2027).

## Monorepo Structure

- `backend/` — **Phase 1 (Current focus):** Python 3.12+, FastAPI, Pydantic v2, `pytest`.
  - `app/main.py`: FastAPI entrypoint (`GET /health`, `POST /ask`).
  - `app/schemas.py`: Strict Pydantic request/response models.
  - `app/tax_engine.py`: Pure deterministic OKI vs. 19% Belka tax calculations.
  - `app/agent.py`: Tool-calling LLM agent bound to `tax_engine.py` (use raw OpenAI/Gemini SDK or a minimal 2-node `LangGraph` `StateGraph`).
  - `tests/test_tax_engine.py`: Deterministic unit tests covering all OKI caps & edge cases.
  - `tests/test_evals.py`: Automated LLM evals verifying tool invocation, exact number fidelity, and mandatory disclaimer.
  - `DESIGN.md`: 1-page architecture and design-tradeoff document.
- `frontend/` — **Phase 2 (Later):** Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts (deployed on Vercel).
  - Static Server Components for SEO/GEO (`/`, `/gdzie-otworzyc-oki`, `/oki-vs-ike`).
  - Client-side `'use client'` `/kalkulator` with 100% browser-side calculations and XTB CSV/XLSX parsing.

## Statutory Tax Rules (`Dz.U. 2026 poz. 1098`, 2027)

- **OKI100 exemption cap:** Up to **100,000 PLN** annual average value in qualifying assets (GPW stocks with PLN share capital, PLN bonds, qualifying funds).
- **OKI25 sub-limit (inside the 100k cap):** Up to **25,000 PLN** for savings, deposits, and retail Polish treasury bonds (e.g. EDO, TOS, ROD).
- **Exemption order (Art. 26 ust. 2):** Apply the savings exemption first, up to `min(savings, 25,000)`. Investments then use the remainder of the combined 100,000 PLN cap: `100,000 - min(savings, 25,000)`. Savings above 25,000 PLN do **not** consume extra room in the 100,000 PLN cap.
- **Excess & non-qualifying assets (`OKIØ`):** Foreign stocks/ETFs and any amount above the caps are taxed at **0.85% per year** of annual average value in 2027 — **even in losing years**.
- **Three input buckets:** The tax engine takes three annual average values: savings (Art. 26 ust. 1 pkt 1), qualifying investments (Art. 26 ust. 1 pkt 2), and OKI assets with no exemption (`OKIØ`).
- **`OKIØ` is fully taxable:** Non-exempt OKI assets are taxed on their entire average value from the first złoty. They do **not** consume the 25,000 / 100,000 PLN exemption caps.
- **Tax base:** Sum of (1) savings above 25,000 PLN, (2) investments above the remaining exemption room, and (3) the full `OKIØ` value. Then multiply by the 2027 rate.
- **2027 rate (Art. 43):** **0.85%**. From 2028 the rate follows Art. 25 (19% of the NBP reference rate, minimum 0.1%).
- **Statutory average (Art. 23–24):** The legal base is the annual average of daily valuations across all of a taxpayer’s OKI accounts, not the portfolio value on one day.
- **v1 portfolio snapshot:** The calculator may accept today’s value or year-end value as a simpler custom-portfolio input. That figure is an **estimate**, not the Art. 23 annual average. The UI and explanations must say this clearly.
- **Later inputs:** A field for the statutory annual average, or a history/CSV import, can be added later without changing the 25,000 / 100,000 exemption logic.
- **Out of v1 scope:** Computing the Art. 23–24 average from daily valuations, the post-2027 rate, and exemption-limit indexation from 2030 (Art. 26 ust. 5, Art. 44).
- **Comparison baseline:** Standard 19% Polish capital gains tax (_podatek Belki_) on realized profits/dividends. Belka applies to assets **outside** OKI; it is a separate tax from the OKI asset-value tax.

## Hard Architectural Rules

1. **Zero LLM math:** The LLM must NEVER calculate tax figures itself. All numbers must come from deterministic functions in `tax_engine.py`, called as a tool, and explained from the returned JSON.
2. **No classic LangChain:** Do NOT use legacy `LangChain` chains or `AgentExecutor`. Use either the raw provider SDK or a minimal 2-node `LangGraph` `StateGraph`.
3. **No RAG:** Do NOT add vector databases or RAG. The statutory rules fit cleanly in structured code and the system prompt.
4. **Stateless & privacy-first (v1):** No database, no authentication, and never persist user portfolio data on a server.
5. **Mandatory compliance disclaimer:** Every user-facing explanation must clearly state it is an educational simulation, not tax or investment advice.
6. **Cost & abuse guardrails:** Enforce strict `max_tokens` (<= 450), input length limits, per-IP rate limits, and response caching for preset scenarios.

## Engineering & Coding Standards

- **Test-first workflow:** Write or update `pytest` cases in `tests/` before implementing or modifying tax logic.
- **Keep code simple and auditable:** Prefer explicit, readable Python with type hints over clever abstractions or heavy wrappers. Every function should be small enough to explain line-by-line.
- **Never commit secrets:** Load API keys strictly from environment variables (`.env` gitignored, provide `.env.example`).

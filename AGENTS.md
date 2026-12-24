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
- **Excess & non-qualifying assets (`OKIØ`):** Foreign stocks/ETFs and any amount above the caps are taxed at **0.85% per year** of annual average value in 2027 — **even in losing years**.
- **Comparison baseline:** Standard 19% Polish capital gains tax (_podatek Belki_) on realized profits/dividends.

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

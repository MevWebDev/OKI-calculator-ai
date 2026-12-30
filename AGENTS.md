# Project Context — OKI 2027 Tax Calculator & AI Assistant

## Goal

An educational Polish OKI (Osobiste Konto Inwestycyjne) 2027 tax calculator and AI assistant based on the Act of 3 July 2026 (`Dz.U. 2026 poz. 1098`, effective 1 January 2027). The Python tax engine is the single source of truth. The calculator UI and the AI agent both use it.

## Current State (v1, deployed)

- **Backend:** FastAPI on FastAPI Cloud (`https://backend-64b536eb.fastapicloud.dev`).
- **Frontend:** Next.js on Vercel (`https://frontend-plum-eight-98.vercel.app`).
- **All tax math runs on the backend.** The frontend never calculates tax. It calls `GET /tax` or `POST /ask`.

## Monorepo Structure

- `backend/`: Python 3.12+, FastAPI, Pydantic v2, LangGraph, pytest. Managed with `uv`, linted with `ruff`.
  - `app/main.py`: FastAPI entrypoint and CORS.
    - `GET /`: health check.
    - `GET /tax?savings_value=&investments_value=&no_oki_value=`: returns `{tax, total_value, base}`, `400` on negative values, `422` on non-integers.
    - `POST /ask` with `{"question": str}` (1–500 characters): returns `{answer}`, or `503` if the agent fails.
  - `app/tax_engine.py`: pure deterministic `calculate_tax()` using `Decimal` and `ROUND_HALF_UP`. Returns `OKI_TAX_OUTPUT`. Raises `ValueError` on negatives.
  - `app/schemas.py`: Pydantic models (`OKI_TAX_INPUT`, `OKI_TAX_OUTPUT`).
  - `app/agent.py`: LangGraph `StateGraph(MessagesState)` with an `llm` node (Gemini via `langchain-google-genai`), a `tools` node (`ToolNode`) and `tools_condition` routing. One tool, `oki_tax`, wraps `calculate_tax()`. `build_graph(llm)` takes the model as a parameter for testing. `get_graph()` creates the Gemini client lazily and is cached.
  - `tests/test_tax_engine.py`: parametrized engine tests for caps, exemption order, rounding and edge cases.
  - `tests/test_api.py`: `/tax` endpoint tests.
  - `tests/test_agent.py`: tool loop and `/ask` tests with a fake chat model (no API key needed).
  - `requirements.txt`: generated for deployment with `uv pip compile pyproject.toml -o requirements.txt`. Regenerate it after every dependency change.
- `frontend/`: Next.js (App Router), React, TypeScript, Tailwind CSS.
  - `app/page.tsx`: calculator form calling `GET /tax`.
  - `app/chat-widget.tsx`: floating assistant chat calling `POST /ask`. Chat history is kept only in the browser's `localStorage`.

## Environment Variables

- `GOOGLE_API_KEY` (backend, required for `/ask`): Gemini API key. `.env` locally, env var on FastAPI Cloud.
- `LLM_MODEL` (backend, optional): model name, default `gemini-3.5-flash-lite`.
- `NEXT_PUBLIC_BACKEND_URL` (frontend): backend base URL.
- `.env*` files are gitignored at the root and in both apps. Never commit secrets.

## Statutory Tax Rules (`Dz.U. 2026 poz. 1098`, 2027)

- **OKI100 exemption cap:** up to **100,000 PLN** annual average value in qualifying assets (GPW stocks with PLN share capital, PLN bonds, qualifying funds).
- **OKI25 sub-limit (inside the 100k cap):** up to **25,000 PLN** for savings, deposits and retail Polish treasury bonds (e.g. EDO, TOS, ROD).
- **Exemption order (Art. 26 ust. 2):** apply the savings exemption first, up to `min(savings, 25,000)`. Investments then use the remainder of the combined cap: `100,000 - min(savings, 25,000)`. Savings above 25,000 PLN do **not** consume extra room in the 100,000 PLN cap.
- **Excess and non-qualifying assets (`OKIØ`):** foreign stocks/ETFs and any amount above the caps are taxed at **0.85% per year** of annual average value in 2027, **even in losing years**.
- **Three input buckets:** savings (Art. 26 ust. 1 pkt 1), qualifying investments (Art. 26 ust. 1 pkt 2), and OKI assets with no exemption (`OKIØ`).
- **`OKIØ` is fully taxable** from the first złoty and does **not** consume the 25,000 / 100,000 PLN caps.
- **Tax base:** (1) savings above 25,000 PLN + (2) investments above the remaining exemption room + (3) the full `OKIØ` value. Multiply by the 2027 rate and round to whole PLN.
- **2027 rate (Art. 43):** **0.85%**. From 2028 the rate follows Art. 25 (19% of the NBP reference rate, minimum 0.1%).
- **Statutory average (Art. 23–24):** the legal base is the annual average of daily valuations across all OKI accounts. v1 takes user-entered averages as an **estimate** and must say so.
- **Out of v1 scope:** computing averages from daily valuations, the post-2027 rate, limit indexation from 2030 (Art. 26 ust. 5, Art. 44), and any comparison with the 19% Belka tax.

## Hard Architectural Rules

1. **Zero LLM math:** the LLM must NEVER calculate tax figures itself. All numbers come from `calculate_tax()`, called through the `oki_tax` tool, and are explained from the returned JSON.
2. **Single source of truth:** tax logic lives only in `backend/app/tax_engine.py`. Do not reimplement it in the frontend or in prompts.
3. **Explicit LangGraph only:** no legacy LangChain chains, no `AgentExecutor`, no one-line prebuilt agents. Keep the graph visible in `agent.py`. Use `langchain_core` imports (the full `langchain` package is not installed).
4. **Testable without keys:** keep `build_graph(llm)` model-injectable and the Gemini client lazy. The default test suite must pass without `GOOGLE_API_KEY`.
5. **No RAG:** no vector databases. The rules fit in code and the system prompt.
6. **Stateless and privacy-first:** no database, no authentication, never persist user portfolio data on the server.
7. **Mandatory disclaimer:** every user-facing explanation states it is an educational simulation, not tax or investment advice.
8. **Guardrails:** input max 500 characters, `max_tokens` 500, `503` with a Polish message on model failure.

## Known Gaps / Next Steps

- `/ask` is stateless: no conversation memory. Next: LangGraph checkpointer with a thread ID, and send chat history from the widget.
- No per-IP rate limiting or response caching yet.
- No automated real-model evals yet (planned `tests/test_evals.py`, run only when `GOOGLE_API_KEY` is set): tool called, exact numbers in answer, follow-up when amounts are missing, disclaimer present.
- Later features: "sell and rebuy inside OKI?" calculator, broker CSV import.

## Engineering Standards

- **Test-first for tax logic:** add or update `pytest` cases before changing `tax_engine.py`.
- **Simple and auditable:** explicit, readable Python with type hints. Every function small enough to explain line by line.
- **UI copy in Polish**, code and docs in English.

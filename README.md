# OKI 2027 Tax Calculator + AI Assistant

An educational calculator for the new Polish **OKI (Osobiste Konto Inwestycyjne)** account, plus an AI assistant that explains the result in plain Polish. The tax math is done by a deterministic, tested Python engine. **The LLM never calculates anything itself**: it calls the engine as a tool and explains the numbers it gets back.

- **Live app:** https://frontend-plum-eight-98.vercel.app
- **API docs (Swagger):** https://backend-64b536eb.fastapicloud.dev/docs

> Educational simulation only. Not tax or investment advice.

## What it does

OKI starts on 1 January 2027 (`Dz.U. 2026 poz. 1098`). In 2027 the account is taxed at **0.85% of the annual average value** above the exemptions:

- up to **25,000 PLN** of savings is exempt (applied first),
- qualifying investments use the rest of the shared **100,000 PLN** limit,
- assets with no exemption are taxed from the first złoty.

You can use it two ways:

1. **Calculator:** enter three amounts and get the tax, the tax base and the total value.
2. **Assistant:** ask a question in Polish, e.g. *"Mam 30 tys. oszczędności, 90 tys. inwestycji i 20 tys. poza zwolnieniem. Ile zapłacę?"*

## Architecture

```mermaid
graph LR
  UI[Next.js frontend] -->|GET /tax| API[FastAPI]
  UI -->|POST /ask| API
  API --> ENGINE[tax_engine.py<br/>Decimal, tested]
  API --> AGENT[LangGraph agent]
  AGENT -->|tool call| ENGINE
```

The agent is a small LangGraph `StateGraph` with an explicit tool loop:

```mermaid
graph LR
  START --> llm[LLM node: Gemini]
  llm -->|asks for a tool| tools[tools node: oki_tax]
  tools --> llm
  llm -->|final answer| END
```

1. The LLM reads the question and extracts the three amounts.
2. If any amount is missing, it asks for it instead of guessing.
3. It calls the `oki_tax` tool, which wraps `calculate_tax()`.
4. It explains the returned JSON (`tax`, `base`, `total_value`) and adds the disclaimer.

### Key design decisions

- **Zero LLM math.** Tax numbers only come from `calculate_tax()`, which uses `Decimal` with `ROUND_HALF_UP`. The same function powers the calculator and the agent, so there is one source of truth.
- **Testable without an API key.** `build_graph(llm)` takes the model as a parameter, so tests run the whole tool loop with a fake model. The Gemini client is created lazily on the first request, so the test suite never needs `GOOGLE_API_KEY`.
- **Explicit graph, no legacy chains.** No `AgentExecutor` and no hidden prebuilt agent: every node and edge is visible in `backend/app/agent.py`.
- **Provider-agnostic.** The model name comes from the `LLM_MODEL` env var.
- **Guardrails.** Questions are limited to 500 characters (Pydantic), output to 500 tokens, and model failures return a clear `503` instead of a raw `500`.

## Tech stack

| Layer | Tools |
|---|---|
| Backend | Python 3.12, FastAPI, Pydantic v2, uv, ruff |
| AI | LangGraph, LangChain Core, Google Gemini API |
| Tests | pytest, FastAPI TestClient |
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS |
| Deploy | FastAPI Cloud (backend), Vercel (frontend) |

## Project structure

```
backend/
  app/
    main.py         # FastAPI app: GET /tax, POST /ask, CORS
    tax_engine.py   # deterministic OKI 2027 tax calculation
    schemas.py      # Pydantic models
    agent.py        # LangGraph agent + oki_tax tool
  tests/
    test_tax_engine.py  # parametrized engine tests (caps, rounding, edge cases)
    test_api.py         # /tax endpoint tests
    test_agent.py       # tool loop + /ask tests with a fake model
frontend/
  app/
    page.tsx         # calculator
    chat-widget.tsx  # assistant chat
```

## Running locally

**Backend**

```bash
cd backend
uv sync
echo "GOOGLE_API_KEY=your-key" > .env   # free key from Google AI Studio
uv run fastapi dev app/main.py          # http://127.0.0.1:8000/docs
```

**Tests** (no API key needed)

```bash
cd backend
uv run pytest
```

**Frontend**

```bash
cd frontend
npm install
echo "NEXT_PUBLIC_BACKEND_URL=http://127.0.0.1:8000" > .env.local
npm run dev                             # http://localhost:3000
```

## API examples

```bash
curl "https://backend-64b536eb.fastapicloud.dev/tax?savings_value=30000&investments_value=90000&no_oki_value=20000"
# {"tax":340,"total_value":140000,"base":40000}
```

```bash
curl -X POST https://backend-64b536eb.fastapicloud.dev/ask \
  -H "Content-Type: application/json" \
  -d '{"question":"Mam 30 tys. oszczędności, 90 tys. inwestycji i 20 tys. poza zwolnieniem. Ile zapłacę?"}'
# {"answer":"Podstawa opodatkowania wynosi 40 000 PLN, a podatek OKI to 340 PLN. ... To nie jest porada inwestycyjna ani podatkowa."}
```

## Known limitations

- **The chat is stateless.** Each question is answered on its own, so give all three amounts in one message.
- **Inputs are estimates.** The law uses the annual average of daily valuations. The calculator takes the averages you enter and does not compute them from history.
- **2027 only.** From 2028 the rate depends on the NBP reference rate, and limits are indexed from 2030. Neither is modelled yet.
- **Free-tier LLM.** The Gemini free tier has daily request limits, and Google may use free-tier prompts to improve its products. Don't enter personal data.

## Next steps

- Conversation memory with a LangGraph checkpointer and a thread ID
- Automated evals against the real model: tool is called, exact numbers in the answer, follow-up when amounts are missing, disclaimer present
- Per-IP rate limiting and caching for common questions
- A "sell and rebuy inside OKI?" calculator

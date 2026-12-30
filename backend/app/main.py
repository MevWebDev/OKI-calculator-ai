from dotenv import load_dotenv


load_dotenv()

import logging

from langchain_core.messages import HumanMessage
from pydantic import BaseModel, Field
from app.agent import get_graph

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.tax_engine import calculate_tax
from app.schemas import OKI_TAX_OUTPUT


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=500)


app = FastAPI()

origins = [
    "http://localhost:3000",
    "http://localhost:8080",
    "https://frontend-plum-eight-98.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logger = logging.getLogger(__name__)

@app.get("/")
async def root():
    return {"message": "Hello World"}


@app.get("/tax", response_model=OKI_TAX_OUTPUT)
async def tax(savings_value: int, investments_value: int, no_oki_value: int):
    if savings_value < 0 or investments_value < 0 or no_oki_value < 0:
        raise HTTPException(status_code=400, detail="Wartości nie mogą być ujemne")
    return calculate_tax(savings_value, investments_value, no_oki_value)


@app.post("/ask")
async def ask(req: AskRequest):
    try:
        result = await get_graph().ainvoke({"messages": [HumanMessage(req.question)]})
        return {"answer": result["messages"][-1].text}
    except Exception:
        logger.exception("Agent failed")
        raise HTTPException(status_code=503, detail="Asystent chwilowo niedostępny")
    
    
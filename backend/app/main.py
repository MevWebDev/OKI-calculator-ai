from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.tax_engine import calculate_tax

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


@app.get("/")
async def root():
    return {"message": "Hello World"}


@app.get("/tax")
async def tax(savings_value: int, investments_value: int, no_oki_value: int):
    if savings_value < 0 or investments_value < 0 or no_oki_value < 0:
        raise HTTPException(status_code=400, detail="Wartości nie mogą być ujemne")
    result = calculate_tax(savings_value, investments_value, no_oki_value)
    return {"tax": result.tax, "total_value":result.total_value,"base":result.base}

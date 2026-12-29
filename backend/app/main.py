
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from tax_engine import calculate_tax

app = FastAPI()

origins = [
    "http://localhost.tiangolo.com",
    "https://localhost.tiangolo.com",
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
async def tax(savings_value:int, investments_value:int, no_oki_value:int):
    tax = calculate_tax(savings_value, investments_value, no_oki_value)
    return {"tax": tax}

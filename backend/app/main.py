from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

origins = [
    "http://localhost.tiangolo.com",
    "https://localhost.tiangolo.com",
    "http://localhost:3000",
    "http://localhost:8080",
    "https://frontend-plum-eight-98.vercel.app"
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

@app.get("/wiktorek")
async def wiktor():
    return {"message": "Wiktor to gey"}

@app.get("/madzia")
async def madzia():
    return {"message": "Smiej sie smiej jak glupi glupi gej"}

@app.get("/items/{item_id}")
async def read_item(item_id: int):
    return {"item_id": item_id}
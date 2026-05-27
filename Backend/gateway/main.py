from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from controllers.init import *
from database import create_tables

app = FastAPI()

# Create database tables on startup
create_tables()

# Configure CORS before including routes
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        'http://localhost:5173',
        'https://localhost:5173',
        'http://localhost:5174',
        'https://localhost:5174',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:5174'
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=3600
)

app.include_router(AuthenticationRouter)
app.include_router(EventRouter)

@app.get("/")
def home():
    return "Started FaSTAPI on 15.4.2026...."

@app.get("/test")
def test():
    return {
        "code": 200,
        "message": "Backend API is working!",
        "timestamp": "May 8, 2026"
    }

@app.get("/klu")
def klu1():
    return "Welcome to Y25 S4 Class on 16.4.26"
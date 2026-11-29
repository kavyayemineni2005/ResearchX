import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.db.session import init_db
from app.api.router import api_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database tables on startup
    init_db()
    print("[ResearchX] Database schema verified and initialized.")
    yield
    print("[ResearchX] Shutting down.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Autonomous AI Research Assistant Backend — Real Literature Discovery, PDF Ingestion, Multi-Paper Comparison, and Grounded Synthesis",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration allowing local Vite dev server and external clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "name": settings.PROJECT_NAME,
        "status": "online",
        "version": "1.0.0",
        "docs_url": "/docs",
        "health_url": "/health"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "ResearchX Autonomous Backend",
        "version": "1.0.0"
    }

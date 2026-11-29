from fastapi import APIRouter
from app.api.endpoints import research, papers, logs, analysis, study

api_router = APIRouter()
api_router.include_router(research.router)
api_router.include_router(papers.router)
api_router.include_router(analysis.router)
api_router.include_router(logs.router)
api_router.include_router(study.router)


import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
PDF_DIR = DATA_DIR / "pdfs"
CACHE_DIR = DATA_DIR / "cache"

for directory in (DATA_DIR, PDF_DIR, CACHE_DIR):
    directory.mkdir(parents=True, exist_ok=True)

SQLITE_PATH = (DATA_DIR / "researchx.db").as_posix()

class Settings(BaseSettings):
    PROJECT_NAME: str = "ResearchX"
    API_V1_STR: str = "/api"
    DATABASE_URL: str = f"sqlite:///{SQLITE_PATH}"
    
    # Paper retrieval settings
    ARXIV_MAX_RESULTS: int = 8
    S2_MAX_RESULTS: int = 5
    PDF_DOWNLOAD_TIMEOUT_SECS: int = 15
    
    # Semantic Scholar optional key
    SEMANTIC_SCHOLAR_API_KEY: str = ""

    # LLM Settings (Optional API keys; system has built-in smart synthesis engine for reliable fallback)
    GEMINI_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""
    DEFAULT_LLM_PROVIDER: str = "auto"
    
    # Untrusted data limits
    MAX_PDF_SIZE_MB: int = 25
    MAX_EXTRACTED_PAGES: int = 25
    
    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )

settings = Settings()

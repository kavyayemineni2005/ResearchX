from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from app.schemas.study import (
    StudyGenerateRequest,
    StudyPackResponse,
    StudyStatusResponse,
    UniversalSearchRequest,
    UniversalSearchResponse,
    DeadlineItem
)
from app.services.study_service import study_service

router = APIRouter(prefix="/study", tags=["Student Study"])

@router.get("/status", response_model=StudyStatusResponse)
def get_study_ai_status(api_key: Optional[str] = Query(default=None)):
    """
    Checks if an AI provider (Gemini or OpenAI) is active or configured.
    """
    return study_service.get_status(api_key)

@router.get("/deadlines", response_model=List[DeadlineItem])
def get_verified_deadlines():
    """
    Returns verified upcoming academic, hackathon, internship, research paper,
    and scholarship deadlines with official links. Never fabricates deadlines.
    """
    return study_service.get_verified_deadlines()

@router.post("/search", response_model=UniversalSearchResponse)
def universal_ai_search(request: UniversalSearchRequest):
    """
    Google-style Universal AI search answering ANY query, topic, question, or subject.
    Generates Introduction, Simple Explanation, Detailed Explanation, Real-world Examples,
    Important Points, Conclusion, and dynamic Follow-up Questions.
    """
    if not request.query or not request.query.strip():
        raise HTTPException(status_code=400, detail="Search query must not be empty.")

    try:
        return study_service.universal_search(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search generation error: {str(e)}")

@router.post("/generate", response_model=StudyPackResponse)
def generate_study_pack(request: StudyGenerateRequest):
    """
    Generates a complete 9-part student study pack for any subject/topic,
    customized by academic level (Beginner, Intermediate, Advanced) and focus mode.
    """
    if not request.topic or not request.topic.strip():
        raise HTTPException(status_code=400, detail="Topic must not be empty.")

    try:
        study_pack = study_service.generate_study_pack(request)
        return study_pack
    except ValueError as e:
        # Configuration error (e.g. No AI provider configured for an arbitrary topic)
        raise HTTPException(
            status_code=400,
            detail={
                "error_code": "NO_AI_PROVIDER",
                "message": str(e)
            }
        )
    except RuntimeError as e:
        # External API failure
        raise HTTPException(
            status_code=502,
            detail={
                "error_code": "AI_GENERATION_FAILED",
                "message": str(e)
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Internal study pack generation error: {str(e)}"
        )

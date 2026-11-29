from app.services.arxiv_client import arxiv_client, ArxivClient
from app.services.s2_client import s2_client, SemanticScholarClient
from app.services.discovery_service import discovery_service, DiscoveryService
from app.services.pdf_service import pdf_service, PDFService
from app.services.paper_analysis_service import paper_analysis_service, PaperAnalysisService
from app.services.comparison_service import comparison_service, MultiPaperComparisonService
from app.services.execution_log_service import execution_log_service, ExecutionLogService
from app.services.llm_service import llm_service, LLMService

__all__ = [
    "arxiv_client",
    "ArxivClient",
    "s2_client",
    "SemanticScholarClient",
    "discovery_service",
    "DiscoveryService",
    "pdf_service",
    "PDFService",
    "paper_analysis_service",
    "PaperAnalysisService",
    "comparison_service",
    "MultiPaperComparisonService",
    "execution_log_service",
    "ExecutionLogService",
    "llm_service",
    "LLMService",
]

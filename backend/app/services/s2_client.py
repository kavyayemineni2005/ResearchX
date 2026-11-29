import re
from typing import List, Dict, Any, Optional
import httpx
from app.config import settings

S2_SEARCH_URL = "https://api.semanticscholar.org/graph/v1/paper/search"

class SemanticScholarClient:
    def __init__(self, timeout: float = 12.0):
        self.timeout = timeout

    def search(self, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        """
        Searches Semantic Scholar API for academic papers with citation counts.
        Provides graceful fallback on rate limits (HTTP 429) or network timeouts.
        Never fabricates papers or citations.
        """
        clean_query = re.sub(r'[^a-zA-Z0-9\s_\-]', ' ', query).strip()
        if not clean_query:
            return []

        params = {
            "query": clean_query,
            "limit": limit,
            "fields": "paperId,externalIds,url,title,authors,year,abstract,citationCount,influentialCitationCount,openAccessPdf"
        }

        headers = {
            "User-Agent": "ResearchX-Bot/1.0 (academic research assistant; mailto:contact@researchx.ai)"
        }
        if settings.SEMANTIC_SCHOLAR_API_KEY:
            headers["x-api-key"] = settings.SEMANTIC_SCHOLAR_API_KEY

        try:
            with httpx.Client(timeout=self.timeout, follow_redirects=True, headers=headers) as client:
                response = client.get(S2_SEARCH_URL, params=params)
                if response.status_code == 200:
                    data = response.json()
                    papers = []
                    for item in data.get("data", []):
                        authors = ", ".join([a.get("name", "").strip() for a in item.get("authors", []) if a.get("name")]) or "Unknown Authors"
                        pdf_obj = item.get("openAccessPdf") or {}
                        pdf_url = pdf_obj.get("url") if pdf_obj else None
                        
                        external_ids = item.get("externalIds") or {}
                        arxiv_id = external_ids.get("ArXiv")
                        doi = external_ids.get("DOI")
                        s2_id = item.get("paperId")
                        source_url = item.get("url") or (f"https://www.semanticscholar.org/paper/{s2_id}" if s2_id else None)

                        papers.append({
                            "source": "semantic_scholar",
                            "arxiv_id": arxiv_id,
                            "doi": doi,
                            "s2_id": s2_id,
                            "title": item.get("title", "Untitled").strip(),
                            "authors": authors,
                            "year": item.get("year"),
                            "abstract": (item.get("abstract") or "").strip(),
                            "source_url": source_url,
                            "pdf_url": pdf_url,
                            "citation_count": item.get("citationCount", 0),
                            "is_selected": True
                        })
                    return papers
                elif response.status_code == 429:
                    print(f"[S2Client] Rate limit reached (HTTP 429) for query '{query}'. Falling back gracefully.")
                    return []
                else:
                    print(f"[S2Client] HTTP {response.status_code} for query '{query}'. Falling back gracefully.")
                    return []
        except httpx.TimeoutException:
            print(f"[S2Client] Query timed out after {self.timeout}s for '{query}'. Graceful fallback.")
            return []
        except Exception as e:
            print(f"[S2Client] Query failed for '{query}': {e}. Graceful fallback.")
            return []

s2_client = SemanticScholarClient()

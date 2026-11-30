import re
from typing import List, Dict, Any, Optional
import httpx
from app.config import settings
from app.services.arxiv_client import extract_core_keywords, calculate_paper_relevance

S2_SEARCH_URL = "https://api.semanticscholar.org/graph/v1/paper/search"

class SemanticScholarClient:
    def __init__(self, timeout: float = 4.0):
        self.timeout = timeout

    def search(self, query: str, limit: int = 5, filter_relevance: bool = True) -> List[Dict[str, Any]]:
        """
        Searches Semantic Scholar API for academic papers with citation counts.
        Provides graceful fallback on rate limits (HTTP 429) or network timeouts.
        Rejects unrelated papers using strict topic relevance validation.
        Never fabricates papers or citations.
        """
        clean_query = re.sub(r'[^a-zA-Z0-9\s_\-]', ' ', query).strip()
        if not clean_query:
            return []

        core_words = extract_core_keywords(clean_query)
        search_query = " ".join(core_words[:6]) if core_words else clean_query

        params = {
            "query": search_query,
            "limit": limit * 2 if filter_relevance else limit,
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

                        p_dict = {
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
                        }
                        if filter_relevance:
                            rel = calculate_paper_relevance(p_dict, query)
                            if rel > 0.15:
                                p_dict["relevance_score"] = round(rel, 2)
                                papers.append(p_dict)
                        else:
                            papers.append(p_dict)

                    return papers[:limit]
                elif response.status_code == 429:
                    print(f"[S2Client] Rate limit reached (HTTP 429) for query '{query}'. Falling back gracefully.")
                    return []
                else:
                    print(f"[S2Client] HTTP {response.status_code} for query '{query}'")
                    return []
        except httpx.TimeoutException:
            print(f"[S2Client] Request timed out after {self.timeout}s for query: {query}")
            return []
        except Exception as e:
            print(f"[S2Client] Search failed for '{query}': {e}")
            return []

s2_client = SemanticScholarClient()

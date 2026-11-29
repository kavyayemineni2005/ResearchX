import re
from typing import List, Dict, Any, Optional
from app.services.arxiv_client import arxiv_client
from app.services.s2_client import s2_client
from app.schemas.paper import PaperMetadata
from app.config import settings

class DiscoveryService:
    def __init__(self):
        self.arxiv = arxiv_client
        self.s2 = s2_client

    def normalize_title(self, title: str) -> str:
        """Normalized string for deduplication."""
        return re.sub(r'[^a-zA-Z0-9]', '', title).lower()

    def discover_papers(
        self,
        query: str,
        max_results: int = 5,
        use_semantic_scholar: bool = True
    ) -> List[PaperMetadata]:
        """
        Discovers academic papers across arXiv and Semantic Scholar.
        - Stores source URLs and paper identifiers (arXiv ID, DOI, Semantic Scholar ID).
        - Merges citation counts and metadata across sources.
        - Never fabricates papers or citations.
        - Provides graceful fallback if Semantic Scholar is unavailable or rate-limited.
        """
        results: List[Dict[str, Any]] = []
        seen_keys = set()

        # 1. Fetch from arXiv
        arxiv_papers = self.arxiv.search(query, max_results=max_results)
        for p in arxiv_papers:
            norm_key = self._get_dedup_key(p)
            if norm_key and norm_key not in seen_keys:
                seen_keys.add(norm_key)
                results.append(p)

        # 2. Fetch from Semantic Scholar if enabled
        if use_semantic_scholar and len(results) < max_results * 2:
            s2_papers = self.s2.search(query, limit=max_results)
            for p in s2_papers:
                norm_key = self._get_dedup_key(p)
                if norm_key in seen_keys:
                    # Enrich existing paper with citation count or DOI if missing
                    self._enrich_paper(results, norm_key, p)
                else:
                    seen_keys.add(norm_key)
                    results.append(p)

        # Limit to max_results requested and validate via Pydantic
        validated_papers: List[PaperMetadata] = []
        for raw in results[:max_results]:
            try:
                validated_papers.append(PaperMetadata(**raw))
            except Exception as e:
                print(f"[DiscoveryService] Skipping invalid paper record: {e}")

        return validated_papers

    def _get_dedup_key(self, paper: Dict[str, Any]) -> str:
        if paper.get("arxiv_id"):
            # Normalize e.g. "2305.18290v1" -> "2305.18290"
            clean_id = re.sub(r'v\d+$', '', paper["arxiv_id"])
            return f"arxiv:{clean_id}"
        if paper.get("doi"):
            return f"doi:{paper['doi'].strip().lower()}"
        if paper.get("title"):
            return f"title:{self.normalize_title(paper['title'])[:50]}"
        return ""

    def _enrich_paper(self, existing_list: List[Dict[str, Any]], key: str, s2_paper: Dict[str, Any]):
        for existing in existing_list:
            if self._get_dedup_key(existing) == key:
                if s2_paper.get("citation_count", 0) > existing.get("citation_count", 0):
                    existing["citation_count"] = s2_paper["citation_count"]
                if not existing.get("doi") and s2_paper.get("doi"):
                    existing["doi"] = s2_paper["doi"]
                if not existing.get("s2_id") and s2_paper.get("s2_id"):
                    existing["s2_id"] = s2_paper["s2_id"]
                break

discovery_service = DiscoveryService()

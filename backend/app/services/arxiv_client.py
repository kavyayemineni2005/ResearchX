import re
import urllib.parse
import xml.etree.ElementTree as ET
from typing import List, Dict, Any, Optional, Set
import httpx
from app.config import settings

ARXIV_API_URL = "https://export.arxiv.org/api/query"

# Atom XML namespaces
ATOM_NS = {
    "atom": "http://www.w3.org/2005/Atom",
    "arxiv": "http://arxiv.org/schemas/atom"
}

# Stop words to ignore when extracting core scientific keywords
STOP_WORDS: Set[str] = {
    "what", "is", "an", "in", "a", "the", "of", "for", "on", "to", "with",
    "explain", "describe", "define", "how", "does", "do", "can", "please",
    "about", "using", "based", "papers", "paper", "research", "study",
    "studies", "and", "or", "from", "at", "by", "this", "that", "into",
    "towards", "between", "over", "under", "via", "through"
}

def extract_core_keywords(query: str) -> List[str]:
    """Extracts non-stopword topical scientific keywords from query."""
    clean = re.sub(r'[^a-zA-Z0-9\s_\-]', ' ', query).strip()
    words = clean.split()
    meaningful = [w for w in words if len(w) > 1 and w.lower() not in STOP_WORDS]
    return meaningful if meaningful else [w for w in words if len(w) > 1]

def calculate_paper_relevance(paper: Dict[str, Any], topic: str) -> float:
    """
    Computes a strict scientific relevance score (0.0 to 1.0) between paper metadata and topic.
    Rejects papers with insufficient topical overlap.
    """
    topic_clean = re.sub(r'[^a-zA-Z0-9\s]', ' ', topic).lower()
    topic_tokens = set([w for w in topic_clean.split() if len(w) > 2 and w not in STOP_WORDS])
    if not topic_tokens:
        topic_tokens = set([w for w in topic_clean.split() if len(w) > 1])

    if not topic_tokens:
        return 0.5

    title_text = (paper.get("title") or "").lower()
    abstract_text = (paper.get("abstract") or "").lower()

    title_matches = sum(1 for t in topic_tokens if t in title_text)
    abstract_matches = sum(1 for t in topic_tokens if t in abstract_text)

    # Require at least one key term in title or at least two key terms in abstract
    if len(topic_tokens) >= 2:
        if title_matches == 0 and abstract_matches < 2:
            return 0.0
    else:
        if title_matches == 0 and abstract_matches == 0:
            return 0.0

    score = (title_matches * 3.0 + abstract_matches) / (len(topic_tokens) * 4.0)
    return min(1.0, score)

class ArxivClient:
    def __init__(self, timeout: float = 4.0):
        self.timeout = timeout

    def search(self, query: str, max_results: int = 5, filter_relevance: bool = True) -> List[Dict[str, Any]]:
        """
        Searches arXiv using the Atom API. Returns structured paper metadata.
        Filters out stop words and verifies paper relevance against the topic.
        Never fabricates paper info or citations.
        """
        clean_query = re.sub(r'[^a-zA-Z0-9\s_\-]', ' ', query).strip()
        if not clean_query:
            return []

        # Extract topical keywords excluding conversational stop words
        core_words = extract_core_keywords(clean_query)
        if len(core_words) > 1:
            formatted_query = " AND ".join([f"all:{w}" for w in core_words[:4]])
        else:
            formatted_query = f"all:{core_words[0]}" if core_words else f"all:{clean_query}"

        params = {
            "search_query": formatted_query,
            "start": 0,
            "max_results": max_results * 2 if filter_relevance else max_results,
            "sortBy": "relevance",
            "sortOrder": "descending"
        }

        try:
            headers = {"User-Agent": "ResearchX-Bot/1.0 (academic research assistant; mailto:contact@researchx.ai)"}
            with httpx.Client(timeout=self.timeout, follow_redirects=True, headers=headers) as client:
                response = client.get(ARXIV_API_URL, params=params)
                if response.status_code == 200:
                    raw_papers = self._parse_atom_feed(response.text)
                    if not raw_papers and len(core_words) > 1:
                        # Broader single-term fallback if 0 papers returned
                        params["search_query"] = f"all:{core_words[0]}"
                        resp_fallback = client.get(ARXIV_API_URL, params=params)
                        if resp_fallback.status_code == 200:
                            raw_papers = self._parse_atom_feed(resp_fallback.text)

                    if not filter_relevance:
                        return raw_papers[:max_results]

                    # Filter and score papers strictly by topical relevance
                    relevant_papers: List[Dict[str, Any]] = []
                    for p in raw_papers:
                        rel = calculate_paper_relevance(p, query)
                        if rel > 0.15:
                            p["relevance_score"] = round(rel, 2)
                            relevant_papers.append(p)

                    return relevant_papers[:max_results]
                else:
                    print(f"[ArxivClient] HTTP error {response.status_code} for query: {query}")
                    return []
        except httpx.TimeoutException:
            print(f"[ArxivClient] Request timed out after {self.timeout}s for query: {query}")
            return []
        except Exception as e:
            print(f"[ArxivClient] Search failed for '{query}': {e}")
            return []

    def _parse_atom_feed(self, xml_text: str) -> List[Dict[str, Any]]:
        papers: List[Dict[str, Any]] = []
        try:
            root = ET.fromstring(xml_text)
            entries = root.findall("atom:entry", ATOM_NS)
            for entry in entries:
                # Title
                title_elem = entry.find("atom:title", ATOM_NS)
                title = title_elem.text.strip().replace("\n", " ") if title_elem is not None and title_elem.text else "Untitled"
                title = re.sub(r"\s+", " ", title)

                # Abstract / Summary
                summary_elem = entry.find("atom:summary", ATOM_NS)
                abstract = summary_elem.text.strip().replace("\n", " ") if summary_elem is not None and summary_elem.text else ""
                abstract = re.sub(r"\s+", " ", abstract)

                # Authors
                author_elems = entry.findall("atom:author/atom:name", ATOM_NS)
                authors = ", ".join([a.text.strip() for a in author_elems if a.text and a.text.strip()]) or "Unknown Authors"

                # ID and URLs
                id_elem = entry.find("atom:id", ATOM_NS)
                raw_id = id_elem.text.strip() if id_elem is not None and id_elem.text else ""
                
                # Extract arxiv clean id (e.g., 2305.18290 or 2305.18290v1)
                arxiv_id_match = re.search(r"(\d{4}\.\d{4,5}(?:v\d+)?)", raw_id)
                arxiv_id = arxiv_id_match.group(1) if arxiv_id_match else raw_id.split("/")[-1]

                source_url = raw_id if raw_id.startswith("http") else f"https://arxiv.org/abs/{arxiv_id}"

                # DOI if present in entry
                doi_elem = entry.find("arxiv:doi", ATOM_NS)
                doi = doi_elem.text.strip() if doi_elem is not None and doi_elem.text else None

                # Published Year
                published_elem = entry.find("atom:published", ATOM_NS)
                year = None
                if published_elem is not None and published_elem.text:
                    year_match = re.search(r"^(\d{4})", published_elem.text)
                    if year_match:
                        year = int(year_match.group(1))

                # PDF link
                pdf_url = f"https://arxiv.org/pdf/{arxiv_id}.pdf"
                links = entry.findall("atom:link", ATOM_NS)
                for link in links:
                    if link.attrib.get("title") == "pdf" or link.attrib.get("type") == "application/pdf":
                        pdf_url = link.attrib.get("href", pdf_url)
                        break

                papers.append({
                    "source": "arxiv",
                    "arxiv_id": arxiv_id,
                    "doi": doi,
                    "s2_id": None,
                    "title": title,
                    "authors": authors,
                    "year": year,
                    "abstract": abstract,
                    "source_url": source_url,
                    "pdf_url": pdf_url,
                    "citation_count": 0,
                    "is_selected": True
                })
        except Exception as e:
            print(f"[ArxivClient] XML parse error: {e}")

        return papers

arxiv_client = ArxivClient()

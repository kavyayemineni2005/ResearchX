import re
import urllib.parse
import xml.etree.ElementTree as ET
from typing import List, Dict, Any, Optional
import httpx
from app.config import settings

ARXIV_API_URL = "http://export.arxiv.org/api/query"

# Atom XML namespaces
ATOM_NS = {
    "atom": "http://www.w3.org/2005/Atom",
    "arxiv": "http://arxiv.org/schemas/atom"
}

class ArxivClient:
    def __init__(self, timeout: float = 15.0):
        self.timeout = timeout

    def search(self, query: str, max_results: int = 5) -> List[Dict[str, Any]]:
        """
        Searches arXiv using the Atom API. Returns structured paper metadata.
        Never fabricates paper info or citations.
        """
        clean_query = re.sub(r'[^a-zA-Z0-9\s_\-]', ' ', query).strip()
        if not clean_query:
            return []

        formatted_query = f"all:{urllib.parse.quote(clean_query)}"
        params = {
            "search_query": formatted_query,
            "start": 0,
            "max_results": max_results,
            "sortBy": "relevance",
            "sortOrder": "descending"
        }

        try:
            headers = {"User-Agent": "ResearchX-Bot/1.0 (academic research assistant; mailto:contact@researchx.ai)"}
            with httpx.Client(timeout=self.timeout, follow_redirects=True, headers=headers) as client:
                response = client.get(ARXIV_API_URL, params=params)
                if response.status_code == 200:
                    return self._parse_atom_feed(response.text)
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

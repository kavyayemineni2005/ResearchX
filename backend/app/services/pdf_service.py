import os
import re
import hashlib
from pathlib import Path
from typing import Dict, List, Any, Optional
import httpx
import pymupdf as fitz
from app.config import PDF_DIR, settings

class PDFService:
    def __init__(self, storage_dir: Path = PDF_DIR):
        self.storage_dir = storage_dir
        self.storage_dir.mkdir(parents=True, exist_ok=True)

    def download_pdf(self, url: str, paper_id: str) -> Optional[str]:
        """
        Downloads a paper PDF safely with size validation and local caching.
        Returns the absolute local file path if successful, or None on failure.
        """
        if not url:
            return None

        # Clean url if it's an arXiv abstract URL rather than pdf
        if "arxiv.org/abs/" in url:
            url = url.replace("/abs/", "/pdf/")
        if "arxiv.org" in url and not url.endswith(".pdf"):
            url = f"{url}.pdf"

        # Consistent local naming using paper_id and URL hash
        url_hash = hashlib.md5(url.encode("utf-8")).hexdigest()
        target_path = self.storage_dir / f"{paper_id}_{url_hash}.pdf"

        # Check cache
        if target_path.exists() and target_path.stat().st_size > 1024:
            return target_path.as_posix()

        try:
            headers = {
                "User-Agent": "ResearchX-Bot/1.0 (academic research assistant; mailto:contact@researchx.ai)"
            }
            with httpx.Client(timeout=settings.PDF_DOWNLOAD_TIMEOUT_SECS, follow_redirects=True, headers=headers) as client:
                with client.stream("GET", url) as response:
                    if response.status_code != 200:
                        print(f"[PDFService] Failed to download {url}: HTTP {response.status_code}")
                        return None

                    # Check Content-Type header if provided
                    content_type = response.headers.get("content-type", "").lower()
                    if content_type and "pdf" not in content_type and "octet-stream" not in content_type:
                        print(f"[PDFService] Unexpected content-type '{content_type}' for {url}")

                    max_bytes = settings.MAX_PDF_SIZE_MB * 1024 * 1024
                    downloaded_bytes = 0
                    with open(target_path, "wb") as f:
                        for chunk in response.iter_bytes(chunk_size=32768):
                            downloaded_bytes += len(chunk)
                            if downloaded_bytes > max_bytes:
                                print(f"[PDFService] PDF exceeded max size {settings.MAX_PDF_SIZE_MB}MB")
                                target_path.unlink(missing_ok=True)
                                return None
                            f.write(chunk)

            if target_path.exists() and target_path.stat().st_size > 1024:
                return target_path.as_posix()
            else:
                target_path.unlink(missing_ok=True)
                return None
        except Exception as e:
            print(f"[PDFService] Error downloading {url}: {e}")
            target_path.unlink(missing_ok=True)
            return None

    def extract_and_sanitize(self, pdf_path: str) -> Dict[str, Any]:
        """
        Extracts structured text from a PDF file using PyMuPDF.
        Sanitizes untrusted text to neutralize prompt injection patterns.
        Categorizes text into standard scientific paper sections.
        """
        if not pdf_path or not os.path.exists(pdf_path):
            return {
                "success": False,
                "sections": {},
                "section_texts": {},
                "claims": [],
                "full_text": "",
                "page_count": 0,
                "error": "File does not exist"
            }

        sections: Dict[str, List[Dict[str, Any]]] = {
            "Abstract": [],
            "Introduction": [],
            "Methodology": [],
            "Experiments": [],
            "Results": [],
            "Discussion": [],
            "Conclusion": [],
            "General": []
        }
        all_claims: List[Dict[str, Any]] = []
        full_text_parts: List[str] = []

        # Regex patterns for detecting academic section headers
        section_patterns = [
            (r'^(?:1|I)?\s*(?:Abstract)', "Abstract"),
            (r'^(?:1|I|\d+)\.?\s*(?:Introduction|Background)', "Introduction"),
            (r'^(?:2|II|\d+)\.?\s*(?:Method|Methodology|Approach|Model|Architecture|Proposed Method)', "Methodology"),
            (r'^(?:3|III|\d+)\.?\s*(?:Experiment|Evaluation|Setup|Benchmark)', "Experiments"),
            (r'^(?:4|IV|\d+)\.?\s*(?:Result|Findings|Analysis|Empirical)', "Results"),
            (r'^(?:5|V|\d+)\.?\s*(?:Discussion|Limitation|Ablation)', "Discussion"),
            (r'^(?:6|VI|\d+)\.?\s*(?:Conclusion|Summary|Future Work|Future Research)', "Conclusion")
        ]

        page_count = 0
        try:
            doc = fitz.open(pdf_path)
            page_count = len(doc)
            max_pages = min(page_count, settings.MAX_EXTRACTED_PAGES)
            current_section = "Abstract"

            for page_idx in range(max_pages):
                page = doc[page_idx]
                page_num = page_idx + 1
                text = page.get_text("text")
                if not text:
                    continue

                lines = text.split("\n")
                for line in lines:
                    trimmed = line.strip()
                    if not trimmed or len(trimmed) < 2:
                        continue

                    # Check for section header line
                    matched_section = None
                    if len(trimmed) < 70:
                        for pattern, sec_name in section_patterns:
                            if re.search(pattern, trimmed, re.IGNORECASE):
                                matched_section = sec_name
                                break

                    if matched_section:
                        current_section = matched_section
                        continue

                    # Sanitize line against prompt injections and bad bytes
                    sanitized_line = self._sanitize_text(trimmed)
                    if not sanitized_line:
                        continue

                    sections[current_section].append({
                        "text": sanitized_line,
                        "page": page_num
                    })
                    full_text_parts.append(sanitized_line)

                    # Extract candidate empirical claims
                    if current_section in ("Results", "Methodology", "Experiments", "Abstract", "Conclusion"):
                        if self._is_empirical_claim(sanitized_line):
                            all_claims.append({
                                "section_name": current_section,
                                "claim_text": sanitized_line,
                                "quote_snippet": sanitized_line[:200],
                                "page_number": page_num,
                                "confidence": "high"
                            })

            doc.close()
        except Exception as e:
            print(f"[PDFService] PyMuPDF extraction error on {pdf_path}: {e}")
            return {
                "success": False,
                "sections": sections,
                "section_texts": {},
                "claims": [],
                "full_text": "",
                "page_count": page_count,
                "error": str(e)
            }

        # Build clean joined text per section
        section_texts = {
            sec: " ".join([item["text"] for item in items])
            for sec, items in sections.items()
            if items
        }

        # Limit claims to the top high-signal empirical sentences
        filtered_claims = self._deduplicate_and_rank_claims(all_claims, limit=12)

        return {
            "success": True,
            "sections": sections,
            "section_texts": section_texts,
            "claims": filtered_claims,
            "full_text": "\n".join(full_text_parts[:500]),
            "page_count": page_count,
            "error": None
        }

    def _sanitize_text(self, text: str) -> str:
        """
        Neutralizes prompt injection patterns and cleans unreadable characters.
        """
        # Strip system / assistant / instruction tokens
        cleaned = re.sub(
            r'(?i)(?:ignore\s+previous\s+instructions|system\s*:|assistant\s*:|developer\s+mode|roleplay\s+as)',
            '[REDACTED_PROMPT_TAG]',
            text
        )
        # Remove null bytes and non-printable control chars except newlines/tabs
        cleaned = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]', '', cleaned)
        return cleaned.strip()

    def _is_empirical_claim(self, sentence: str) -> bool:
        """
        Heuristic filter for empirical, quantitative, or scientific result statements.
        """
        if len(sentence) < 40 or len(sentence) > 350:
            return False

        empirical_keywords = [
            r'\b(?:outperforms?|improves?|achieves?|reduces?|demonstrates?|yields?)\b',
            r'\b(?:accuracy|f1[- ]score|bleu|rouge|perplexity|latency|speedup|throughput)\b',
            r'\b(?:statistically\s+significant|baseline|state-of-the-art|sota)\b',
            r'\b(?:\d+(?:\.\d+)?%|\bby\s+\d+\b)',
            r'\b(?:consistently|substantially|significantly|empirically)\b'
        ]
        return any(re.search(pat, sentence, re.IGNORECASE) for pat in empirical_keywords)

    def _deduplicate_and_rank_claims(self, claims: List[Dict[str, Any]], limit: int = 12) -> List[Dict[str, Any]]:
        seen = set()
        unique = []
        for c in claims:
            normalized = re.sub(r'[^a-zA-Z0-9]', '', c["claim_text"][:60]).lower()
            if normalized not in seen:
                seen.add(normalized)
                unique.append(c)
                if len(unique) >= limit:
                    break
        return unique

pdf_service = PDFService()

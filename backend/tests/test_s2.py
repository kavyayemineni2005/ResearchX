from unittest.mock import patch, MagicMock
import httpx
from app.services.s2_client import s2_client

def test_s2_graceful_fallback_on_rate_limit():
    # Simulate HTTP 429 Rate Limit from Semantic Scholar
    mock_resp = MagicMock()
    mock_resp.status_code = 429

    with patch("httpx.Client.get", return_value=mock_resp):
        results = s2_client.search("Transformer Architecture")
        assert results == []

def test_s2_graceful_fallback_on_timeout():
    # Simulate network timeout
    with patch("httpx.Client.get", side_effect=httpx.TimeoutException("Timeout")):
        results = s2_client.search("Large Language Models")
        assert results == []

def test_s2_parsing_real_structure():
    mock_resp = MagicMock()
    mock_resp.status_code = 200
    mock_resp.json.return_value = {
        "data": [
            {
                "paperId": "s2_abc123",
                "title": "Attention Is All You Need",
                "authors": [{"name": "Ashish Vaswani"}, {"name": "Noam Shazeer"}],
                "year": 2017,
                "abstract": "The dominant sequence transduction models are based on complex recurrent or convolutional neural networks.",
                "citationCount": 95000,
                "externalIds": {"ArXiv": "1706.03762", "DOI": "10.5555/3295222.3295349"},
                "url": "https://www.semanticscholar.org/paper/s2_abc123",
                "openAccessPdf": {"url": "https://arxiv.org/pdf/1706.03762.pdf"}
            }
        ]
    }

    with patch("httpx.Client.get", return_value=mock_resp):
        papers = s2_client.search("Attention Is All You Need")
        assert len(papers) == 1
        p = papers[0]
        assert p["source"] == "semantic_scholar"
        assert p["arxiv_id"] == "1706.03762"
        assert p["doi"] == "10.5555/3295222.3295349"
        assert p["citation_count"] == 95000
        assert "Ashish Vaswani" in p["authors"]
        assert p["pdf_url"] == "https://arxiv.org/pdf/1706.03762.pdf"

from app.services.arxiv_client import arxiv_client

def test_arxiv_atom_parsing_comprehensive():
    sample_atom_xml = """<?xml version="1.0" encoding="UTF-8"?>
    <feed xmlns="http://www.w3.org/2005/Atom" xmlns:arxiv="http://arxiv.org/schemas/atom">
      <entry>
        <id>http://arxiv.org/abs/2305.18290v1</id>
        <published>2023-05-29T17:59:19Z</published>
        <title>Direct Preference Optimization: Your Language Model is Secretly a Reward Model</title>
        <summary>While standard reinforcement learning from human feedback is complex, we introduce DPO.</summary>
        <author><name>Rafael Rafailov</name></author>
        <author><name>Archit Sharma</name></author>
        <arxiv:doi>10.1234/dpo.2023</arxiv:doi>
        <link href="http://arxiv.org/pdf/2305.18290v1" rel="related" type="application/pdf"/>
      </entry>
    </feed>
    """
    papers = arxiv_client._parse_atom_feed(sample_atom_xml)
    assert len(papers) == 1
    p = papers[0]
    assert p["source"] == "arxiv"
    assert p["arxiv_id"] == "2305.18290v1"
    assert "Direct Preference Optimization" in p["title"]
    assert "Rafael Rafailov" in p["authors"]
    assert p["year"] == 2023
    assert p["doi"] == "10.1234/dpo.2023"
    assert p["source_url"] == "http://arxiv.org/abs/2305.18290v1"
    assert p["pdf_url"] == "http://arxiv.org/pdf/2305.18290v1"
    assert p["citation_count"] == 0

def test_arxiv_empty_query():
    assert arxiv_client.search("") == []
    assert arxiv_client.search("   ") == []

import pytest
import uuid
import asyncio
from app.services.llm_service import llm_service
from app.services.arxiv_client import arxiv_client
from app.services.discovery_service import discovery_service
from app.db.session import SessionLocal
from app.db.crud import create_research_run, get_papers_by_run, get_gaps_by_run, get_hypotheses_by_run
from app.agent.runner import run_autonomous_agent

TEST_TOPICS = [
    {
        "topic": "Precision Agriculture with Multispectral UAV Remote Sensing",
        "expected_domain": "Agriculture",
        "expected_metric": "MAE"
    },
    {
        "topic": "Post-Quantum Cryptography and Lattice-Based Key Encapsulation",
        "expected_domain": "Cybersecurity",
        "expected_metric": "False Positive"
    },
    {
        "topic": "CRISPR-Cas9 Off-Target Mutation Screening with Deep Neural Models",
        "expected_domain": "Healthcare",
        "expected_metric": "AUROC"
    },
    {
        "topic": "Zero-Knowledge Rollup Scalability and State Bloat in Distributed Ledgers",
        "expected_domain": "Blockchain",
        "expected_metric": "TPS"
    },
    {
        "topic": "Sim-to-Real Policy Transfer in Autonomous Drone Navigation",
        "expected_domain": "Robotics",
        "expected_metric": "Task Success Rate"
    }
]

def test_domain_detection_and_query_expansion():
    """Verify that domain detection and query expansion dynamically adapt across all 5 domains."""
    for item in TEST_TOPICS:
        topic = item["topic"]
        domain_info = llm_service.detect_research_domain(topic)
        
        # Verify domain is correctly classified
        assert item["expected_domain"].lower() in domain_info["domain"].lower()
        assert len(domain_info["subdomains"]) >= 2
        assert len(domain_info["keywords"]) >= 2
        assert item["expected_metric"].lower() in domain_info["metrics"].lower()
        
        # Verify query expansion generates 3-4 specialized search queries
        queries = llm_service.expand_research_queries(topic)
        assert len(queries) >= 3
        assert queries[0] == topic
        assert any(term in queries[1].lower() for term in ["methodology", "architecture", "remote", "cryptography", "clinical", "distributed", "policy"])

def test_session_isolation_across_topics():
    """Verify that completely different topics run with strict session isolation and generate distinct artifacts."""
    async def _test():
        generated_dossiers = []

        for item in TEST_TOPICS[:2]:
            topic = item["topic"]
            # Initialize run in SQLite
            db = SessionLocal()
            run = create_research_run(db, topic)
            run_id = run.id
            db.close()

            # Execute autonomous agent (without HITL approval for test automation)
            await run_autonomous_agent(run_id=run_id, topic=topic, max_papers=2, require_approval=False)

            # Retrieve session artifacts from DB
            db = SessionLocal()
            papers = get_papers_by_run(db, run_id)
            gaps = get_gaps_by_run(db, run_id)
            hypotheses = get_hypotheses_by_run(db, run_id)
            db.close()

            # Ensure session generated real artifacts
            assert len(papers) >= 1
            assert len(gaps) >= 1
            assert len(hypotheses) >= 1

            # Check topic relevance in titles / gaps / hypotheses
            first_paper = papers[0]
            assert first_paper.run_id == run_id
            
            first_gap = gaps[0]
            assert first_gap.run_id == run_id
            assert topic.lower() in first_gap.title.lower() or topic.lower() in first_gap.description.lower()

            first_hypo = hypotheses[0]
            assert first_hypo.run_id == run_id
            assert topic.lower() in first_hypo.title.lower() or topic.lower() in first_hypo.hypothesis_statement.lower()

            generated_dossiers.append({
                "run_id": run_id,
                "topic": topic,
                "paper_titles": [p.title for p in papers],
                "gap_titles": [g.title for g in gaps],
                "hypo_titles": [h.title for h in hypotheses]
            })

        # Verify session isolation: no two topics share the same papers or hypotheses
        for i in range(len(generated_dossiers)):
            for j in range(i + 1, len(generated_dossiers)):
                d1 = generated_dossiers[i]
                d2 = generated_dossiers[j]
                assert d1["run_id"] != d2["run_id"]
                assert d1["topic"] != d2["topic"]
                # Set intersection of paper titles must be empty
                common_papers = set(d1["paper_titles"]).intersection(set(d2["paper_titles"]))
                assert len(common_papers) == 0, f"Cross-session leakage between {d1['topic']} and {d2['topic']}"
                common_hypos = set(d1["hypo_titles"]).intersection(set(d2["hypo_titles"]))
                assert len(common_hypos) == 0, f"Hypothesis leakage between {d1['topic']} and {d2['topic']}"

    asyncio.run(_test())

def test_crop_disease_darshan_phishing_domains():
    """Verify domain classification and query expansion for Crop Disease, Smart Fair Darshan, and Phishing Detection."""
    # 1. Crop Disease Detection
    d_crop = llm_service.detect_research_domain("Crop Disease Detection")
    assert "agriculture" in d_crop["domain"].lower()
    assert "computer vision" in d_crop["domain"].lower()
    assert "machine learning" in d_crop["domain"].lower()
    assert "healthcare" not in d_crop["domain"].lower()
    assert "medicine" not in d_crop["domain"].lower()
    q_crop = llm_service.expand_research_queries("Crop Disease Detection")
    assert len(q_crop) >= 3
    assert any("leaf" in q.lower() or "pathology" in q.lower() or "disease" in q.lower() for q in q_crop)

    # 2. Smart Fair Darshan
    d_darshan = llm_service.detect_research_domain("Smart Fair Darshan")
    assert "crowd" in d_darshan["domain"].lower() or "queue" in d_darshan["domain"].lower()
    assert "healthcare" not in d_darshan["domain"].lower()
    assert "agriculture" not in d_darshan["domain"].lower()
    q_darshan = llm_service.expand_research_queries("Smart Fair Darshan")
    assert len(q_darshan) >= 3
    assert any("crowd" in q.lower() or "queue" in q.lower() or "darshan" in q.lower() for q in q_darshan)

    # 3. AI-Based Phishing Detection
    d_phish = llm_service.detect_research_domain("AI-Based Phishing Detection")
    assert "cybersecurity" in d_phish["domain"].lower()
    assert "natural language processing" in d_phish["domain"].lower()
    assert "healthcare" not in d_phish["domain"].lower()
    assert "agriculture" not in d_phish["domain"].lower()
    q_phish = llm_service.expand_research_queries("AI-Based Phishing Detection")
    assert len(q_phish) >= 3
    assert any("phish" in q.lower() or "url" in q.lower() or "detection" in q.lower() for q in q_phish)

def test_crop_disease_end_to_end_quality():
    """Verify end-to-end 9-stage execution for Crop Disease Detection has zero DPO contamination, no arbitrary numbers, and valid preprints."""
    async def _test():
        topic = "Crop Disease Detection"
        db = SessionLocal()
        run = create_research_run(db, topic)
        run_id = run.id
        db.close()

        # Must complete stage 1 through stage 9 without any NameError (including 're')
        await run_autonomous_agent(run_id=run_id, topic=topic, max_papers=2, require_approval=False)

        db = SessionLocal()
        papers = get_papers_by_run(db, run_id)
        gaps = get_gaps_by_run(db, run_id)
        hypotheses = get_hypotheses_by_run(db, run_id)

        assert len(papers) >= 1
        assert len(gaps) >= 1
        assert len(hypotheses) >= 1

        # Check zero DPO / RLHF / Bradley-Terry contamination
        corpus = " ".join([p.title + " " + (p.abstract or "") for p in papers] + [g.title + " " + g.description for g in gaps] + [h.title + " " + h.hypothesis_statement for h in hypotheses]).lower()
        assert "bradley-terry" not in corpus
        assert "dpo" not in corpus
        assert "rlhf" not in corpus
        assert "direct preference optimization" not in corpus

        # Check no arbitrary numbers in hypotheses
        import re as regex
        for h in hypotheses:
            assert not regex.search(r'\b(?:18%|25%|3\.5%|3%|15%|20%)\b', h.hypothesis_statement)

        # Check preprint labeling (never peer-reviewed)
        for p in papers:
            if p.abstract:
                assert "peer-reviewed" not in p.abstract.lower()

        db.close()

    asyncio.run(_test())

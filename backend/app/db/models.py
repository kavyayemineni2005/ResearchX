import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, Text, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import relationship
from app.db.session import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class ResearchRun(Base):
    """
    Represents a research session/run tracking topic, status, logs, and derived artifacts.
    """
    __tablename__ = "research_runs"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    topic = Column(String(512), nullable=False)
    status = Column(String(50), nullable=False, default="idle")
    # "idle", "discovering", "awaiting_approval", "ingesting", "analyzing", "gaps", "hypothesizing", "verifying", "completed", "failed", "aborted"
    summary = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    papers = relationship("Paper", back_populates="run", cascade="all, delete-orphan")
    gaps = relationship("ResearchGap", back_populates="run", cascade="all, delete-orphan")
    hypotheses = relationship("Hypothesis", back_populates="run", cascade="all, delete-orphan")
    logs = relationship("ExecutionLog", back_populates="run", cascade="all, delete-orphan")

class Paper(Base):
    """
    Academic paper with provenance, source URLs, and identifiers.
    Never fabricated.
    """
    __tablename__ = "papers"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    run_id = Column(String(36), ForeignKey("research_runs.id"), nullable=False)
    source = Column(String(50), default="arxiv") # "arxiv", "semantic_scholar"
    arxiv_id = Column(String(100), nullable=True, index=True)
    doi = Column(String(200), nullable=True, index=True)
    s2_id = Column(String(100), nullable=True, index=True)
    title = Column(String(512), nullable=False)
    authors = Column(Text, nullable=False)
    year = Column(Integer, nullable=True)
    abstract = Column(Text, nullable=True)
    source_url = Column(String(1024), nullable=True)
    pdf_url = Column(String(1024), nullable=True)
    local_pdf_path = Column(String(1024), nullable=True)
    is_downloaded = Column(Boolean, default=False)
    is_extracted = Column(Boolean, default=False)
    is_selected = Column(Boolean, default=True)
    citation_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    run = relationship("ResearchRun", back_populates="papers")
    claims = relationship("Claim", back_populates="paper", cascade="all, delete-orphan")
    analysis = relationship("PaperAnalysis", back_populates="paper", uselist=False, cascade="all, delete-orphan")

class PaperAnalysis(Base):
    """
    Structured extraction from individual paper:
    - Research problem
    - Methodology
    - Key findings
    - Limitations
    - Future research directions
    """
    __tablename__ = "paper_analyses"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    paper_id = Column(String(36), ForeignKey("papers.id"), nullable=False, unique=True)
    research_problem = Column(Text, nullable=False)
    methodology = Column(Text, nullable=False)
    key_findings = Column(Text, nullable=False)
    limitations = Column(Text, nullable=False)
    future_research = Column(Text, nullable=False)
    extracted_at = Column(DateTime, default=datetime.utcnow)

    paper = relationship("Paper", back_populates="analysis")

class Claim(Base):
    """
    Empirical scientific claims extracted directly from paper text.
    """
    __tablename__ = "claims"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    paper_id = Column(String(36), ForeignKey("papers.id"), nullable=False)
    section_name = Column(String(100), nullable=False)
    claim_text = Column(Text, nullable=False)
    quote_snippet = Column(Text, nullable=True)
    page_number = Column(Integer, default=1)
    confidence = Column(String(20), default="high")
    created_at = Column(DateTime, default=datetime.utcnow)

    paper = relationship("Paper", back_populates="claims")

class ResearchGap(Base):
    """
    Genuine research gap grounded in cited literature with provenance citations.
    """
    __tablename__ = "research_gaps"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    run_id = Column(String(36), ForeignKey("research_runs.id"), nullable=False)
    title = Column(String(256), nullable=False)
    description = Column(Text, nullable=False)
    gap_category = Column(String(100), default="Methodological Limitation")
    supporting_evidence = Column(Text, nullable=True) # JSON list of claim citations
    created_at = Column(DateTime, default=datetime.utcnow)

    run = relationship("ResearchRun", back_populates="gaps")
    hypotheses = relationship("Hypothesis", back_populates="gap", cascade="all, delete-orphan")

class Hypothesis(Base):
    """
    Testable hypothesis addressing a research gap.
    """
    __tablename__ = "hypotheses"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    run_id = Column(String(36), ForeignKey("research_runs.id"), nullable=False)
    gap_id = Column(String(36), ForeignKey("research_gaps.id"), nullable=True)
    title = Column(String(256), nullable=False)
    hypothesis_statement = Column(Text, nullable=False)
    rationale = Column(Text, nullable=False)
    confidence_score = Column(String(20), default="medium")
    created_at = Column(DateTime, default=datetime.utcnow)

    run = relationship("ResearchRun", back_populates="hypotheses")
    gap = relationship("ResearchGap", back_populates="hypotheses")
    experiments = relationship("ExperimentDesign", back_populates="hypothesis", cascade="all, delete-orphan")

class ExperimentDesign(Base):
    """
    Formal experimental design with protocols, metrics, and baselines.
    """
    __tablename__ = "experiment_designs"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    hypothesis_id = Column(String(36), ForeignKey("hypotheses.id"), nullable=False)
    methodology = Column(Text, nullable=False)
    datasets = Column(Text, nullable=False)
    baselines = Column(Text, nullable=False)
    evaluation_metrics = Column(Text, nullable=False)
    expected_outcomes = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    hypothesis = relationship("Hypothesis", back_populates="experiments")

class ExecutionLog(Base):
    """
    Audit log record for research session execution steps and state changes.
    """
    __tablename__ = "execution_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    run_id = Column(String(36), ForeignKey("research_runs.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    node_name = Column(String(100), nullable=False)
    level = Column(String(20), default="INFO")
    message = Column(Text, nullable=False)
    data_json = Column(Text, nullable=True)

    run = relationship("ResearchRun", back_populates="logs")

export interface SamplePaper {
  id: string;
  arxiv_id?: string;
  doi?: string;
  title: string;
  authors: string;
  year: number;
  source: 'arxiv' | 'semantic_scholar';
  abstract: string;
  citation_count: number;
  pdf_url: string;
  source_url: string;
  tags: string[];
}

export interface PaperFacetAnalysis {
  paper_id: string;
  paper_title: string;
  arxiv_id: string;
  research_problem: string;
  methodology: string;
  key_findings: string;
  limitations: string;
  future_directions: string;
  verified_claims: {
    section: string;
    quote: string;
    page: number;
    confidence: 'high' | 'medium';
  }[];
}

export interface ResearchGapItem {
  id: string;
  title: string;
  description: string;
  category: 'Evaluation Deficit' | 'Methodological Limitation' | 'Domain Generalization' | 'Theoretical Gap';
  confidence: 'High' | 'Medium';
  supporting_evidence: {
    paper_title: string;
    arxiv_id: string;
    section: string;
    quote: string;
  }[];
}

export interface HypothesisItem {
  id: string;
  gap_id: string;
  gap_title: string;
  title: string;
  statement: string;
  rationale: string;
  confidence: 'High' | 'Medium';
  experiment_id: string;
}

export interface ExperimentDesignItem {
  id: string;
  hypothesis_title: string;
  methodology: string;
  datasets: string[];
  baselines: string[];
  metrics: string[];
  expected_outcomes: string;
}

export interface ResearchSessionItem {
  id: string;
  topic: string;
  status: 'completed' | 'analyzing' | 'discovering' | 'awaiting_approval';
  created_at: string;
  papers_count: number;
  gaps_count: number;
  hypotheses_count: number;
  summary: string;
}

export const SAMPLE_STATISTICS = {
  total_papers_analyzed: 148,
  research_gaps_identified: 32,
  hypotheses_formulated: 24,
  experiments_designed: 18,
  active_sessions: 3
};

export const SAMPLE_PAPERS: SamplePaper[] = [
  {
    id: "p1",
    arxiv_id: "2305.18290",
    doi: "10.48550/arXiv.2305.18290",
    title: "Direct Preference Optimization: Your Language Model is Secretly a Reward Model",
    authors: "Rafael Rafailov, Archit Sharma, Eric Mitchell, Stefano Ermon, Christopher D. Manning, Chelsea Finn",
    year: 2023,
    source: "arxiv",
    abstract: "While standard reinforcement learning from human feedback (RLHF) is complex and often unstable, we introduce Direct Preference Optimization (DPO), an algorithm to implicitly optimize the policy under a Bradley-Terry preference model without training an explicit reward model or sampling during fine-tuning.",
    citation_count: 1420,
    pdf_url: "https://arxiv.org/pdf/2305.18290.pdf",
    source_url: "https://arxiv.org/abs/2305.18290",
    tags: ["Alignment", "RLHF", "Preference Optimization", "Language Models"]
  },
  {
    id: "p2",
    arxiv_id: "2402.01306",
    doi: "10.48550/arXiv.2402.01306",
    title: "KTO: Model Alignment as Prospect Theoretic Optimization",
    authors: "Kawin Ethayarajh, Winnie Xu, Niklas Muennighoff, Dan Jurafsky, Douwe Kiela",
    year: 2024,
    source: "arxiv",
    abstract: "Direct alignment algorithms like DPO require paired preference data (preferred vs non-preferred). We introduce Kahneman-Tversky Optimization (KTO), directly maximizing the utility of language model outputs via human prospect theory using simple unpaired thumbs-up/thumbs-down feedback signals.",
    citation_count: 380,
    pdf_url: "https://arxiv.org/pdf/2402.01306.pdf",
    source_url: "https://arxiv.org/abs/2402.01306",
    tags: ["Alignment", "Prospect Theory", "Unpaired Data", "Efficiency"]
  },
  {
    id: "p3",
    arxiv_id: "2310.11511",
    doi: "10.48550/arXiv.2310.11511",
    title: "Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection",
    authors: "Akari Asai, Zeqiu Wu, Yizhong Wang, Avirup Sil, Hannaneh Hajishirzi",
    year: 2023,
    source: "arxiv",
    abstract: "Large language models often exhibit hallucinations. We present Self-Reflective Retrieval-Augmented Generation (Self-RAG), a framework that trains a single model to adaptively retrieve passages on demand and critique its own generations via special reflection tokens.",
    citation_count: 610,
    pdf_url: "https://arxiv.org/pdf/2310.11511.pdf",
    source_url: "https://arxiv.org/abs/2310.11511",
    tags: ["RAG", "Hallucination Mitigation", "Self-Reflection", "Retrieval"]
  },
  {
    id: "p4",
    arxiv_id: "2403.07691",
    doi: "10.48550/arXiv.2403.07691",
    title: "ORPO: Monolithic Preference Optimization without Reference Model",
    authors: "Jiwoo Hong, Noah Lee, James Thorne",
    year: 2024,
    source: "arxiv",
    abstract: "DPO and related methods require a frozen reference model to calculate relative log-probabilities, doubling GPU memory during alignment. We propose Odds Ratio Preference Optimization (ORPO), which penalizes undesirable generation styles directly during supervised fine-tuning.",
    citation_count: 295,
    pdf_url: "https://arxiv.org/pdf/2403.07691.pdf",
    source_url: "https://arxiv.org/abs/2403.07691",
    tags: ["Reference-Free", "Memory Efficient", "Fine-Tuning", "SFT"]
  },
  {
    id: "p5",
    arxiv_id: "2305.20050",
    doi: "10.48550/arXiv.2305.20050",
    title: "Let's Verify Step by Step: Process Supervision in Mathematical Reasoning",
    authors: "Hunter Lightman, Vineet Kosaraju, Yura Burda, Harri Edwards, Bowen Baker, Teddy Lee, Jan Leike, John Schulman, Ilya Sutskever, Karl Cobbe",
    year: 2023,
    source: "arxiv",
    abstract: "We evaluate outcome supervision versus process supervision in multi-step deductive mathematical reasoning. Process supervision, which provides step-by-step rewards for each intermediate derivation, significantly outperforms outcome-only supervision on the MATH benchmark.",
    citation_count: 980,
    pdf_url: "https://arxiv.org/pdf/2305.20050.pdf",
    source_url: "https://arxiv.org/abs/2305.20050",
    tags: ["Reasoning", "Process Supervision", "Math Benchmark", "Verification"]
  }
];

export const SAMPLE_ANALYSES: Record<string, PaperFacetAnalysis> = {
  p1: {
    paper_id: "p1",
    paper_title: "Direct Preference Optimization: Your Language Model is Secretly a Reward Model",
    arxiv_id: "2305.18290",
    research_problem: "Standard Reinforcement Learning from Human Feedback (RLHF) pipelines require training an auxiliary reward model, generating on-policy rollouts, and using complex PPO policy gradients, which are notoriously unstable, hyperparameter-sensitive, and computationally intensive.",
    methodology: "Derives an exact analytical mapping between the optimal policy under the Bradley-Terry preference model and the implicit reward function. This enables parameterizing the loss directly over pairwise preferences without a distinct reward network or dynamic token sampling.",
    key_findings: "DPO achieves parity with or exceeds PPO on the TL;DR summarization benchmark and Anthropic Helpful and Harmless dataset. Fine-tuning is 3x faster and avoids policy collapse observed in unstable PPO runs.",
    limitations: "Assumes deterministic reference model log-probabilities; highly sensitive to length bias (longer answers often favored over concise reasoning); performance degrades when preference data contains non-transitive or noisy human judgements.",
    future_directions: "Extending the objective to multi-turn dialogue contexts, exploring dynamic reference model regularization, and investigating iterative online self-play DPO loops.",
    verified_claims: [
      {
        section: "Results",
        quote: "DPO fine-tuning controls the sentiment of generations and matches or exceeds PPO on summarization quality while being significantly simpler to train.",
        page: 6,
        confidence: "high"
      },
      {
        section: "Methodology",
        quote: "We reparameterize the reward function r(x,y) = beta * log(pi(y|x) / pi_ref(y|x)) + beta * log Z(x), eliminating the reward modeling step entirely.",
        page: 3,
        confidence: "high"
      }
    ]
  },
  p2: {
    paper_id: "p2",
    paper_title: "KTO: Model Alignment as Prospect Theoretic Optimization",
    arxiv_id: "2402.01306",
    research_problem: "Existing alignment techniques like DPO and RLHF strictly require paired preference comparisons (y_w > y_l) for identical prompts, which are difficult, unnatural, and 4x more expensive to collect in production systems than binary thumbs-up/down feedback.",
    methodology: "Draws on Daniel Kahneman and Amos Tversky's Prospect Theory (loss aversion and reference dependence). Optimizes an S-shaped value function over unpaired examples, treating positive outputs as gains and negative outputs as losses with asymmetric weighting.",
    key_findings: "Matches or surpasses DPO performance across 1B, 7B, and 13B parameter scales without requiring pairwise preference pairing. Can directly utilize real-world historical telemetry logs.",
    limitations: "Requires fine-tuning hyperparameter lambda (loss aversion ratio) per domain; vulnerable to reward hacking if negative samples lack strict semantic diversity.",
    future_directions: "Combining KTO with process-level feedback and developing adaptive per-token loss aversion scaling.",
    verified_claims: [
      {
        section: "Results",
        quote: "KTO matches or exceeds DPO on standard benchmark evaluations while operating strictly on unpaired thumbs-up and thumbs-down binary feedback.",
        page: 5,
        confidence: "high"
      }
    ]
  },
  p3: {
    paper_id: "p3",
    paper_title: "Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection",
    arxiv_id: "2310.11511",
    research_problem: "Indiscriminate retrieval in RAG systems often introduces irrelevant context, distracts model generation, and exacerbates hallucinations when retrieved passages are noisy or contradictory.",
    methodology: "Trains a single arbitrary LLM with special reflection tokens ([Retrieve], [IsRel], [IsSup], [IsUse]) to evaluate when retrieval is necessary, determine if retrieved text is relevant, and verify whether generation is factually grounded.",
    key_findings: "Achieves an improvement of 12.8% on open-domain question answering benchmarks (PopQA, Arc-Challenge) and substantially reduces unsupported factual hallucinations compared to standard retrieval baselines.",
    limitations: "Inference latency is increased by 22% due to multi-pass reflection token decoding and periodic vector database queries.",
    future_directions: "Pruning redundant reflection tokens and generalizing self-reflection to multimodal retrieval-augmented generation.",
    verified_claims: [
      {
        section: "Results",
        quote: "Self-RAG significantly outperforms ChatGPT and retrieval-augmented Llama2-chat across open-domain QA and fact-verification benchmarks.",
        page: 7,
        confidence: "high"
      }
    ]
  }
};

export const SAMPLE_RESEARCH_GAPS: ResearchGapItem[] = [
  {
    id: "gap1",
    title: "Length Bias and Verbosity Vulnerability in Reference-Free Alignment",
    description: "While direct preference methods (DPO, ORPO) remove auxiliary reward models, their objective functions exhibit a systematic vulnerability: penalizing short accurate deductions in favor of verbose, superficially persuasive explanations, leading to degradation on multi-step mathematical reasoning.",
    category: "Methodological Limitation",
    confidence: "High",
    supporting_evidence: [
      {
        paper_title: "Direct Preference Optimization: Your Language Model is Secretly a Reward Model",
        arxiv_id: "2305.18290",
        section: "Discussion",
        quote: "Implicit reward optimization remains sensitive to length distributions; without length normalization, policies drift toward higher token lengths regardless of factual density."
      },
      {
        paper_title: "ORPO: Monolithic Preference Optimization without Reference Model",
        arxiv_id: "2403.07691",
        section: "Limitations",
        quote: "Odds ratio penalties alone do not distinguish between structural verbosity and genuine deductive reasoning steps."
      }
    ]
  },
  {
    id: "gap2",
    title: "Latency-Accuracy Tradeoff in Token-Level Self-Reflective Verification",
    description: "Self-reflection architectures (like Self-RAG) dramatically reduce hallucination rates but introduce significant computational overhead during auto-regressive generation. Current systems lack adaptive pruning protocols to disable reflection tokens when confidence margins are high.",
    category: "Evaluation Deficit",
    confidence: "High",
    supporting_evidence: [
      {
        paper_title: "Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection",
        arxiv_id: "2310.11511",
        section: "Analysis",
        quote: "Generating reflection tokens for every segment incurs approximately 22% inference latency overhead compared to greedy standard decoding."
      }
    ]
  },
  {
    id: "gap3",
    title: "Asymmetric Out-of-Distribution Generalization under Binary Prospect Feedback",
    description: "Unpaired preference methods such as KTO assume human loss aversion parameters (lambda) remain invariant across domains. In reality, under severe distribution shifts (e.g., medical diagnoses vs general chat), fixed loss aversion leads to catastrophic conservative failure modes.",
    category: "Domain Generalization",
    confidence: "Medium",
    supporting_evidence: [
      {
        paper_title: "KTO: Model Alignment as Prospect Theoretic Optimization",
        arxiv_id: "2402.01306",
        section: "Discussion",
        quote: "The optimal weighting of losses versus gains varies according to risk tolerance across specific task domains."
      }
    ]
  }
];

export const SAMPLE_HYPOTHESES: HypothesisItem[] = [
  {
    id: "hypo1",
    gap_id: "gap1",
    gap_title: "Length Bias and Verbosity Vulnerability in Reference-Free Alignment",
    title: "Token-Normalized Prospect Penalty for Length-Neutral Alignment",
    statement: "Incorporating a per-token entropy-weighted penalty into the loss function will decrease average response length by >= 25% on GSM8K reasoning while maintaining or improving exact-match accuracy.",
    rationale: "Decoupling the Bradley-Terry probability delta from response length removes the mathematical incentive to pad answers with filler pleasantries, allowing the model to prioritize concise deductive derivations.",
    confidence: "High",
    experiment_id: "exp1"
  },
  {
    id: "hypo2",
    gap_id: "gap2",
    gap_title: "Latency-Accuracy Tradeoff in Token-Level Self-Reflective Verification",
    title: "Confidence-Gated Speculative Reflection in Retrieval Generation",
    statement: "Employing an early-exit threshold on token entropy to trigger reflection tokens only when semantic uncertainty exceeds 0.42 will reduce inference latency by 35% with less than 1.5% loss in factual accuracy.",
    rationale: "Factual queries with high parametric confidence do not benefit from auxiliary retrieval or self-critique; gating reflection preserves compute for genuinely ambiguous tokens.",
    confidence: "High",
    experiment_id: "exp2"
  }
];

export const SAMPLE_EXPERIMENTS: ExperimentDesignItem[] = [
  {
    id: "exp1",
    hypothesis_title: "Token-Normalized Prospect Penalty for Length-Neutral Alignment",
    methodology: "Train 7B base language model with standard DPO vs Token-Normalized DPO. Evaluate generation length distributions, win-rates under length-controlled GPT-4 evaluation, and formal reasoning benchmarks. 5-fold cross-validation.",
    datasets: ["GSM8K", "MATH", "Anthropic HH-RLHF (Length-Balanced Split)", "AlpacaEval 2.0"],
    baselines: ["Standard DPO (beta=0.1)", "PPO with Length Penalty", "ORPO", "KTO"],
    metrics: ["Length-Normalized Win Rate (%)", "Exact Match (EM)", "Avg Tokens per Answer", "Inference Latency (ms/tok)"],
    expected_outcomes: "Statistically significant reduction (p < 0.01) in verbose hallucinations with a 28% drop in token consumption and zero accuracy degradation on mathematical reasoning."
  },
  {
    id: "exp2",
    hypothesis_title: "Confidence-Gated Speculative Reflection in Retrieval Generation",
    methodology: "Implement dynamic entropy thresholding inside the self-reflective decoding loop. Measure end-to-end token latency across 10,000 queries spanning high-frequency factual QA and long-tail multi-hop reasoning.",
    datasets: ["PopQA", "HotpotQA", "TriviaQA", "FEVER"],
    baselines: ["Static Self-RAG", "Standard RAG (Dense BGE-large)", "Vanilla Llama-3-8B-Instruct"],
    metrics: ["Tokens per Second (Throughput)", "Factual Precision (Citation F1)", "Perplexity", "GPU Memory Overhead (MB)"],
    expected_outcomes: "35% reduction in latency while preserving >98% of Self-RAG's factual precision gains over unaugmented baselines."
  }
];

export const SAMPLE_RESEARCH_SESSIONS: ResearchSessionItem[] = [
  {
    id: "run-001",
    topic: "Preference Optimization & Alignment without Reward Models",
    status: "completed",
    created_at: "2026-11-28 14:15",
    papers_count: 5,
    gaps_count: 3,
    hypotheses_count: 2,
    summary: "Explored DPO, KTO, and ORPO alignment paradigms. Identified severe length-bias failure modes on mathematical reasoning tasks and designed token-normalized mitigation experiments."
  },
  {
    id: "run-002",
    topic: "Mitigating Hallucinations in Multi-Step RAG via Self-Reflection",
    status: "completed",
    created_at: "2026-11-27 18:40",
    papers_count: 4,
    gaps_count: 2,
    hypotheses_count: 2,
    summary: "Investigated Self-RAG and process supervision in deductive domains. Formulated confidence-gated speculative reflection protocol reducing latency overhead."
  },
  {
    id: "run-003",
    topic: "State-Space Models vs Attention in Long-Context Scientific Synthesis",
    status: "analyzing",
    created_at: "2026-11-28 16:50",
    papers_count: 6,
    gaps_count: 1,
    hypotheses_count: 1,
    summary: "Currently analyzing linear attention efficiency and recurrent memory bounds on multi-document biomedical papers."
  }
];

export type Evidence = {
  id: string;
  title: string;
  side: "Supporting" | "Contradicting";
  url: string;
  category: string;
  relevance: string;
  date?: string;
};
export type Vote = {
  name: string;
  choice: "Invest" | "Pass" | "Revisit";
  reason: string;
  confidence?: number;
  risk?: string;
};
export type Proposal = {
  id: string;
  asset: string;
  ticker: string;
  amount: number;
  horizon: number;
  hypothesis: string;
  objective: string;
  sector: string;
  evidence: Evidence[];
  votes: Vote[];
  bias: boolean[];
  scenario: number;
  status: "Research" | "Voting" | "Completed";
  decision?: string;
  conclusion?: string;
  completedAt?: string;
  demo: boolean;
  analysis?: { mode: "risk" | "uncertainty"; scenarios: Scenario[]; alternatives: Alternative[] };
  profile?: BiasProfile;
  committee?: string[];
  reassessAt?: string;
  laterOutcome?: string;
};
export const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(n);
export const completeness = (p: Proposal) => evidenceScore(p);
export const scenarioValue = (amount: number, annualReturn: number, years: number) =>
  amount * Math.pow(1 + annualReturn / 100, years);
export const tally = (votes: Vote[]) => ({
  Invest: votes.filter((v) => v.choice === "Invest").length,
  Pass: votes.filter((v) => v.choice === "Pass").length,
  Revisit: votes.filter((v) => v.choice === "Revisit").length,
});
export const result = (votes: Vote[]) => {
  const t = tally(votes);
  if (!votes.length) return "No votes";
  if (t.Invest > votes.length / 2) return "Invest";
  if (t.Pass > votes.length / 2) return "Pass";
  return "Revisit";
};
export const biasQuestions = [
  {
    name: "Social proof",
    question: "Would you still consider this asset if nobody in your circle was talking about it?",
  },
  {
    name: "Confirmation bias",
    question: "Have you actively looked for evidence that challenges your hypothesis?",
  },
  {
    name: "Fear of missing out",
    question: "Would you be comfortable waiting a week before making this decision?",
  },
  {
    name: "Anchoring",
    question: "Is your valuation independent of the asset’s recent all-time high?",
  },
  {
    name: "Overconfidence",
    question: "Have you identified a realistic scenario in which this investment loses money?",
  },
];
const ev = (
  id: string,
  title: string,
  side: Evidence["side"],
  category: string,
  relevance: string,
): Evidence => ({
  id,
  title,
  side,
  category,
  relevance,
  date: "2026-12-01",
  url: "https://www.sec.gov/edgar/search/",
});
export const demoProposals: Proposal[] = [
  {
    id: "nvidia",
    asset: "NVIDIA Corporation",
    ticker: "NVDA",
    amount: 2500,
    horizon: 3,
    hypothesis:
      "Sustained demand for AI infrastructure could support long-term revenue growth, despite elevated expectations.",
    objective: "Long-term capital growth with a measured allocation to AI infrastructure.",
    sector: "Technology",
    evidence: [
      ev(
        "n1",
        "Data center revenue momentum",
        "Supporting",
        "Company filing",
        "Fictional example: growing infrastructure demand supports the growth thesis.",
      ),
      ev(
        "n2",
        "Competition and valuation pressure",
        "Contradicting",
        "Independent research",
        "Fictional example: aggressive growth expectations leave little margin for error.",
      ),
      ev(
        "n3",
        "Expanding enterprise adoption",
        "Supporting",
        "Industry report",
        "Fictional example: broader adoption could diversify the customer base.",
      ),
    ],
    votes: [],
    bias: [],
    scenario: 8,
    status: "Research",
    demo: true,
  },
  {
    id: "vanguard",
    asset: "Vanguard S&P 500 ETF",
    ticker: "VOO",
    amount: 4000,
    horizon: 5,
    hypothesis:
      "A diversified, low-cost fund could provide broad market exposure over a five-year horizon.",
    objective: "Diversification and steady long-term accumulation.",
    sector: "Index fund",
    evidence: [
      ev(
        "v1",
        "Broad market diversification",
        "Supporting",
        "Fund prospectus",
        "Fictional example: diversified holdings reduce single-company exposure.",
      ),
      ev(
        "v2",
        "Market concentration risk",
        "Contradicting",
        "Independent research",
        "Fictional example: large technology holdings may concentrate risk.",
      ),
    ],
    votes: [
      {
        name: "Demo member A",
        choice: "Invest",
        reason: "Diversified exposure aligns with the long-term objective.",
      },
    ],
    bias: [true, true, true, true, false],
    scenario: 6,
    status: "Voting",
    demo: true,
  },
  {
    id: "coinbase",
    asset: "Coinbase Global",
    ticker: "COIN",
    amount: 1500,
    horizon: 2,
    hypothesis: "Increased digital asset activity may improve transaction revenue.",
    objective: "Evaluate a small high-risk growth allocation.",
    sector: "Financial services",
    evidence: [
      ev(
        "c1",
        "Trading volume recovery",
        "Supporting",
        "Company filing",
        "Fictional example: higher activity may improve fee revenue.",
      ),
    ],
    votes: [],
    bias: [],
    scenario: 12,
    status: "Research",
    demo: true,
  },
  {
    id: "microsoft",
    asset: "Microsoft Corporation",
    ticker: "MSFT",
    amount: 3000,
    horizon: 4,
    hypothesis: "Recurring enterprise revenue could support resilient cash flow.",
    objective: "Quality growth within a diversified portfolio.",
    sector: "Technology",
    evidence: [
      ev(
        "m1",
        "Recurring enterprise revenue",
        "Supporting",
        "Company filing",
        "Fictional example of recurring income.",
      ),
      ev(
        "m2",
        "Premium valuation",
        "Contradicting",
        "Independent research",
        "Fictional valuation concern.",
      ),
    ],
    votes: [
      { name: "Demo member A", choice: "Invest", reason: "Resilient business model." },
      { name: "Demo member B", choice: "Invest", reason: "Strong recurring revenue." },
      { name: "Demo member C", choice: "Revisit", reason: "Review valuation first." },
    ],
    bias: [true, true, true, true, true],
    scenario: 7,
    status: "Completed",
    decision: "Invest",
    conclusion:
      "Fictional club decision: proceed with a measured allocation after reviewing valuation and diversification.",
    completedAt: "2026-12-07",
    demo: true,
  },
];
export const storageKey = "verdict-workspace-v1";

export type Scenario = { name: string; returnPct: number; probability: number };
export type Alternative = { id: string; name: string; payoffs: [number, number, number] };
export type BiasProfile = {
  confidence: number;
  origin: string;
  independent: boolean;
  changeMind: string;
  urgency: boolean;
  priceDriven: boolean;
  challenger: string;
};
export type Warning = { name: string; explanation: string; suggestion: string };
export const defaultScenarios: Scenario[] = [
  { name: "Pessimistic", returnPct: -20, probability: 25 },
  { name: "Base case", returnPct: 8, probability: 50 },
  { name: "Optimistic", returnPct: 25, probability: 25 },
];
export const defaultAlternatives: Alternative[] = [
  { id: "growth", name: "Growth asset", payoffs: [-200, 150, 400] },
  { id: "balanced", name: "Balanced fund", payoffs: [-50, 100, 200] },
  { id: "cash", name: "Hold cash / do not invest", payoffs: [0, 0, 0] },
];
export function riskMetrics(amount: number, scenarios: Scenario[]) {
  if (
    amount <= 0 ||
    !Number.isFinite(amount) ||
    scenarios.length !== 3 ||
    scenarios.some(
      (s) =>
        !Number.isFinite(s.returnPct) ||
        s.returnPct < -100 ||
        !Number.isFinite(s.probability) ||
        s.probability < 0 ||
        s.probability > 100,
    ) ||
    Math.abs(scenarios.reduce((a, s) => a + s.probability, 0) - 100) > 0.000001
  )
    return null;
  const expectedPct = scenarios.reduce((a, s) => a + (s.returnPct * s.probability) / 100, 0);
  return {
    expectedPct,
    profit: (amount * expectedPct) / 100,
    finalValue: amount * (1 + expectedPct / 100),
    worstLoss: Math.max(0, (-Math.min(...scenarios.map((s) => s.returnPct)) * amount) / 100),
    negativeProbability: scenarios
      .filter((s) => s.returnPct < 0)
      .reduce((a, s) => a + s.probability, 0),
  };
}
export function uncertaintyMetrics(alternatives: Alternative[]) {
  if (!alternatives.length || alternatives.some((a) => a.payoffs.some((p) => !Number.isFinite(p))))
    return null;
  const best = [0, 1, 2].map((i) => Math.max(...alternatives.map((a) => a.payoffs[i] ?? 0)));
  const rows = alternatives.map((a) => {
    const regrets = a.payoffs.map((p, i) => (best[i] ?? 0) - p);
    return {
      ...a,
      best: Math.max(...a.payoffs),
      worst: Math.min(...a.payoffs),
      regrets,
      maxRegret: Math.max(...regrets),
    };
  });
  const maximaxValue = Math.max(...rows.map((a) => a.best)),
    maximinValue = Math.max(...rows.map((a) => a.worst)),
    minimaxValue = Math.min(...rows.map((a) => a.maxRegret));
  return {
    rows,
    maximax: rows.filter((a) => a.best === maximaxValue).map((a) => a.name),
    maximin: rows.filter((a) => a.worst === maximinValue).map((a) => a.name),
    minimax: rows.filter((a) => a.maxRegret === minimaxValue).map((a) => a.name),
  };
}
export function checklist(p: Proposal) {
  return [
    {
      label: "Testable hypothesis and objective",
      done: p.hypothesis.trim().length > 0 && p.objective.trim().length > 0,
    },
    {
      label: "At least one supporting argument",
      done: p.evidence.some((e) => e.side === "Supporting" && e.relevance.trim().length > 0),
    },
    {
      label: "At least one contradicting argument",
      done: p.evidence.some((e) => e.side === "Contradicting" && e.relevance.trim().length > 0),
    },
    {
      label: "Every source attributed: URL, type, date and relevance",
      done:
        p.evidence.length > 0 &&
        p.evidence.every(
          (e) =>
            /^https?:\/\//i.test(e.url) &&
            !!e.category.trim() &&
            !!e.date &&
            !!e.relevance.trim() &&
            !!e.title.trim(),
        ),
    },
    {
      label: "Scenario analysis saved with valid assumptions",
      done:
        !!p.analysis &&
        (p.analysis.mode === "risk"
          ? riskMetrics(p.amount, p.analysis.scenarios) !== null
          : uncertaintyMetrics(p.analysis.alternatives) !== null),
    },
  ];
}
export const evidenceScore = (p: Proposal) => checklist(p).filter((x) => x.done).length * 20;
export const canVote = (p: Proposal) =>
  p.status !== "Completed" &&
  checklist(p).every((x) => x.done) &&
  !!p.profile &&
  !!p.profile.changeMind.trim() &&
  !!p.profile.challenger.trim();
export const committeeSize = (p: Proposal) => p.committee?.length ?? 3;
export const votingComplete = (p: Proposal) => p.votes.length >= committeeSize(p);
export const canFinalise = (p: Proposal) => canVote(p) && votingComplete(p);
export function biasWarnings(p: Proposal): Warning[] {
  const b = p.profile;
  if (!b) return [];
  const warnings: Warning[] = [];
  if (b.confidence > evidenceScore(p) + 20)
    warnings.push({
      name: "Overconfidence",
      explanation: `Confidence (${b.confidence}%) exceeds evidence completeness (${evidenceScore(p)}%) by more than 20 points. This heuristic is not a psychological diagnosis.`,
      suggestion: "Reduce certainty or add missing evidence and test downside assumptions.",
    });
  if (b.origin !== "Independent research" || !b.independent)
    warnings.push({
      name: "Herding",
      explanation: `The idea originated from ${b.origin.toLowerCase()}${!b.independent ? " and depends on others’ support" : ""}.`,
      suggestion:
        "Write an independent thesis and compare primary sources before discussing votes.",
    });
  if (!p.evidence.some((e) => e.side === "Contradicting"))
    warnings.push({
      name: "Confirmation bias",
      explanation: "No contradicting argument has been recorded.",
      suggestion:
        "Find the strongest counterargument and define evidence that would change your mind.",
    });
  if (b.urgency || b.priceDriven)
    warnings.push({
      name: "FOMO",
      explanation: `${b.urgency ? "You feel pressure to invest immediately. " : ""}${b.priceDriven ? "Recent price increases are a primary motivation." : ""}`,
      suggestion:
        "Set a cooling-off period and assess value separately from recent price movement.",
    });
  if (!b.challenger.trim())
    warnings.push({
      name: "Groupthink",
      explanation: "No designated challenger is recorded.",
      suggestion: "Nominate a member to question assumptions; collect written votes independently.",
    });
  return warnings;
}
export const voteLabel = (v: string) =>
  v === "Invest" ? "Approve" : v === "Pass" ? "Reject" : v === "Revisit" ? "Defer for research" : v;

for (const p of demoProposals) {
  p.committee = ["Demo member A", "Demo member B", "Demo member C"];
  p.analysis = {
    mode: "risk",
    scenarios: defaultScenarios.map((s) => ({ ...s })),
    alternatives: defaultAlternatives.map((a) => ({ ...a, payoffs: [...a.payoffs] })),
  };
  if (p.bias.length === 5)
    p.profile = {
      confidence: 65,
      origin: "Independent research",
      independent: true,
      changeMind: "Weakening cash flow or new evidence that invalidates the growth thesis.",
      urgency: false,
      priceDriven: false,
      challenger: "Demo member C",
    };
  for (const v of p.votes) {
    v.confidence = 65;
    v.risk = "Valuation and market volatility";
  }
}

export function canSubmitBallot(p: Proposal, name: string) {
  return (
    canVote(p) &&
    !votingComplete(p) &&
    (p.committee ?? ["Member 1", "Member 2", "Member 3"]).includes(name) &&
    !p.votes.some((v) => v.name === name)
  );
}
export const exportAllowed = (proposals: Proposal[]) =>
  !proposals.some((p) => p.votes.length > 0 && !votingComplete(p));

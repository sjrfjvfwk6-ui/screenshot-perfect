import { describe, it, expect } from "vitest";
import {
  biasWarnings,
  canSubmitBallot,
  canFinalise,
  canVote,
  checklist,
  defaultAlternatives,
  defaultScenarios,
  evidenceScore,
  exportAllowed,
  riskMetrics,
  uncertaintyMetrics,
  votingComplete,
  type Proposal,
  completeness,
  demoProposals,
  result,
  scenarioValue,
} from "./model";
describe("Investment decision rules", () => {
  it("compounds scenario returns without making transactions", () => {
    expect(scenarioValue(1000, 10, 2)).toBeCloseTo(1210);
    expect(scenarioValue(1000, -10, 2)).toBeCloseTo(810);
  });
  it("returns no outcome before members vote", () => {
    expect(result([])).toBe("No votes");
  });
  it("resolves tied shared-device ballots to revisit", () => {
    expect(
      result([
        { name: "A", choice: "Invest", reason: "Growth" },
        { name: "B", choice: "Pass", reason: "Risk" },
      ]),
    ).toBe("Revisit");
  });
  it("counts a majority independently", () => {
    expect(
      result([
        { name: "A", choice: "Invest", reason: "Growth" },
        { name: "B", choice: "Invest", reason: "Value" },
        { name: "C", choice: "Pass", reason: "Risk" },
      ]),
    ).toBe("Invest");
  });
  it("labels every demonstration proposal fictional", () => {
    expect(demoProposals.length).toBe(4);
    expect(demoProposals.every((p) => p.demo)).toBe(true);
  });
  it("requires both evidence perspectives for complete readiness", () => {
    const p = demoProposals.find((p) => p.id === "microsoft");
    if (!p) throw new Error("Demo missing");
    expect(completeness(p)).toBe(100);
    expect(
      completeness({ ...p, evidence: p.evidence.filter((e) => e.side === "Supporting") }),
    ).toBe(80);
  });
});

function ready(): Proposal {
  const p = demoProposals.find((p) => p.id === "vanguard");
  if (!p) throw new Error("Fixture missing");
  return { ...p, committee: ["A", "B"], votes: [] };
}
describe("Risk and uncertainty models", () => {
  it("weights three scenario returns by their probabilities", () => {
    const r = riskMetrics(1000, defaultScenarios);
    expect(r?.expectedPct).toBe(5.25);
    expect(r?.profit).toBe(52.5);
    expect(r?.finalValue).toBe(1052.5);
    expect(r?.worstLoss).toBe(200);
    expect(r?.negativeProbability).toBe(25);
  });
  it("rejects probabilities not totalling 100 percent", () => {
    expect(
      riskMetrics(
        1000,
        defaultScenarios.map((s) => ({ ...s, probability: 20 })),
      ),
    ).toBeNull();
  });
  it("rejects negative probabilities and loss assumptions below minus 100 percent", () => {
    expect(
      riskMetrics(1000, [
        { name: "A", returnPct: 5, probability: -10 },
        { name: "B", returnPct: 10, probability: 60 },
        { name: "C", returnPct: -5, probability: 50 },
      ]),
    ).toBeNull();
    expect(
      riskMetrics(
        1000,
        defaultScenarios.map((s) => ({ ...s, returnPct: -101 })),
      ),
    ).toBeNull();
  });
  it("calculates maximax, maximin and minimax regret using known payoffs", () => {
    const u = uncertaintyMetrics(defaultAlternatives);
    expect(u?.maximax).toEqual(["Growth asset"]);
    expect(u?.maximin).toEqual(["Hold cash / do not invest"]);
    expect(u?.minimax).toEqual(["Growth asset", "Balanced fund"]);
    expect(u?.rows.map((r) => r.regrets)).toEqual([
      [200, 0, 0],
      [50, 50, 200],
      [0, 150, 400],
    ]);
  });
});
describe("Evidence, bias and committee safeguards", () => {
  it("uses five transparent twenty-point evidence checkpoints", () => {
    expect(checklist(ready()).length).toBe(5);
    expect(evidenceScore(ready())).toBe(100);
  });
  it("blocks voting without a contradicting argument", () => {
    const p = ready();
    expect(canVote(p)).toBe(true);
    expect(canVote({ ...p, evidence: p.evidence.filter((e) => e.side === "Supporting") })).toBe(
      false,
    );
  });
  it("blocks voting without every source publication date", () => {
    const p = ready();
    expect(canVote({ ...p, evidence: p.evidence.map((e) => ({ ...e, date: "" })) })).toBe(false);
  });
  it("blocks voting without saved valid scenario assumptions", () => {
    const p = ready();
    const { analysis, ...rest } = p;
    expect(canVote(rest)).toBe(false);
  });
  it("blocks voting without a saved change-of-mind condition", () => {
    const p = ready();
    if (!p.profile) throw new Error("Profile missing");
    expect(canVote({ ...p, profile: { ...p.profile, changeMind: "" } })).toBe(false);
  });
  it("blocks voting without a designated challenger", () => {
    const p = ready();
    if (!p.profile) throw new Error("Profile missing");
    expect(canVote({ ...p, profile: { ...p.profile, challenger: "" } })).toBe(false);
  });
  it("flags confidence only when over twenty points above completeness", () => {
    const p = ready();
    if (!p.profile) throw new Error("Profile missing");
    const low = { ...p, evidence: [] };
    expect(
      biasWarnings({ ...low, profile: { ...p.profile, confidence: 60 } }).some(
        (w) => w.name === "Overconfidence",
      ),
    ).toBe(false);
    expect(
      biasWarnings({ ...low, profile: { ...p.profile, confidence: 61 } }).some(
        (w) => w.name === "Overconfidence",
      ),
    ).toBe(true);
  });
  it("flags social origins and immediate-investment pressure", () => {
    const p = ready();
    if (!p.profile) throw new Error("Profile missing");
    expect(
      biasWarnings({ ...p, profile: { ...p.profile, origin: "Friends", urgency: true } }).map(
        (w) => w.name,
      ),
    ).toEqual(["Herding", "FOMO"]);
  });
  it("blocks duplicate ballots and non-members", () => {
    const p = ready();
    expect(canSubmitBallot(p, "A")).toBe(true);
    expect(
      canSubmitBallot({ ...p, votes: [{ name: "A", choice: "Invest", reason: "Growth" }] }, "A"),
    ).toBe(false);
    expect(canSubmitBallot(p, "Outsider")).toBe(false);
  });
  it("locks finalisation and workspace export until every required participant votes", () => {
    const p = { ...ready(), votes: [{ name: "A", choice: "Invest" as const, reason: "Growth" }] };
    expect(votingComplete(p)).toBe(false);
    expect(canFinalise(p)).toBe(false);
    expect(exportAllowed([p])).toBe(false);
    const complete = {
      ...p,
      votes: [...p.votes, { name: "B", choice: "Pass" as const, reason: "Risk" }],
    };
    expect(votingComplete(complete)).toBe(true);
    expect(canFinalise(complete)).toBe(true);
    expect(exportAllowed([complete])).toBe(true);
  });
  it("defers a plurality without absolute majority", () => {
    expect(
      result([
        { name: "A", choice: "Invest", reason: "Growth" },
        { name: "B", choice: "Invest", reason: "Growth" },
        { name: "C", choice: "Pass", reason: "Risk" },
        { name: "D", choice: "Revisit", reason: "Research" },
      ]),
    ).toBe("Revisit");
  });
  it("preserves completed decisions through a JSON storage roundtrip", () => {
    const p = {
      ...ready(),
      status: "Completed" as const,
      decision: "Revisit",
      conclusion: "Research further",
      reassessAt: "2027-01-09",
    };
    expect(JSON.parse(JSON.stringify(p))).toEqual(p);
    expect(canVote(p)).toBe(false);
  });
});

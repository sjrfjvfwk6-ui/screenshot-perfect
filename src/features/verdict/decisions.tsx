import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Download, FileText, LockKeyhole, Scale, Users } from "lucide-react";
import {
  biasWarnings,
  canSubmitBallot,
  canFinalise,
  canVote,
  committeeSize,
  evidenceScore,
  money,
  result,
  riskMetrics,
  tally,
  uncertaintyMetrics,
  voteLabel,
  votingComplete,
  type Proposal,
  type Vote,
} from "./model";
import { EvidenceChecklist } from "./analysis";
type Props = { p: Proposal; update: (p: Proposal) => void };
function download(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
export function VotingRoom({ p, update }: Props) {
  const names = p.committee ?? ["Member 1", "Member 2", "Member 3"];
  const [committee, setCommittee] = useState(names);
  const [count, setCount] = useState(names.length);
  const [member, setMember] = useState("");
  const [choice, setChoice] = useState<Vote["choice"] | "">("");
  const [confidence, setConfidence] = useState(50);
  const [passing, setPassing] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const ns = p.committee ?? ["Member 1", "Member 2", "Member 3"];
    setCommittee(ns);
    setCount(ns.length);
    setMember("");
    setChoice("");
    setPassing(false);
    setMessage("");
  }, [p.id]);
  const complete = votingComplete(p);
  const eligible = canVote(p);
  const remaining = names.filter((n) => !p.votes.some((v) => v.name === n));
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmitBallot(p, member) || !choice) return;
    const f = new FormData(e.currentTarget);
    const reason = String(f.get("reason")).trim(),
      risk = String(f.get("risk")).trim();
    if (!reason || !risk) return;
    update({
      ...p,
      status: "Voting",
      committee: names,
      votes: [...p.votes, { name: member, choice, confidence, reason, risk }],
    });
    e.currentTarget.reset();
    setMember("");
    setChoice("");
    setConfidence(50);
    setPassing(true);
  };
  return (
    <>
      <div className="demo-banner">
        <Users />
        <span>
          Shared-device pass-and-vote · Not multi-device, authenticated or confidential. Ballots are
          hidden by this interface until all committee members vote; browser data can still be
          inspected.
        </span>
      </div>
      <div className="section-head">
        <h2>Investment committee</h2>
        <span className="status">
          {p.votes.length} / {committeeSize(p)} ballots received
        </span>
      </div>
      {!p.votes.length && p.status !== "Completed" && (
        <form
          className="committee-form mb-7"
          onSubmit={(e) => {
            e.preventDefault();
            if (
              committee.some((n) => !n.trim()) ||
              new Set(committee.map((n) => n.trim().toLowerCase())).size !== count
            ) {
              setMessage("Every member needs a unique, non-empty name.");
              return;
            }
            update({ ...p, committee: committee.map((n) => n.trim()) });
            setMessage("Committee saved.");
          }}
        >
          <label className="field max-w-xs">
            Number of members
            <input
              type="number"
              min="2"
              max="20"
              value={count}
              onChange={(e) => {
                const n = Math.max(2, Math.min(20, Number(e.target.value) || 2));
                setCount(n);
                setCommittee(
                  Array.from({ length: n }, (_, i) => committee[i] ?? `Member ${i + 1}`),
                );
              }}
            />
          </label>
          <div className="form-grid">
            {committee.map((n, i) => (
              <label className="field" key={i}>
                Member {i + 1}
                <input
                  required
                  value={n}
                  maxLength={80}
                  onChange={(e) =>
                    setCommittee(committee.map((v, j) => (j === i ? e.target.value : v)))
                  }
                />
              </label>
            ))}
          </div>
          <Button type="submit" variant="outline">
            <Check />
            Save committee
          </Button>
        </form>
      )}
      {message && (
        <p role="status" className="subtitle mb-4">
          {message}
        </p>
      )}
      {complete ? (
        <>
          <div className="theory-note">
            <h3>All required members have voted</h3>
            <p>
              Results are now unlocked. Majority means more than half the committee approves or
              rejects; ties and no absolute majority result in further research.
            </p>
          </div>
          <Results p={p} />
          <Button asChild className="mt-5">
            <Link to="/verdict">
              Open Final Verdict
              <ArrowRight />
            </Link>
          </Button>
        </>
      ) : !eligible ? (
        <div className="detail-columns">
          <section>
            <h2 className="mb-4">Voting is locked</h2>
            <p className="subtitle">
              Complete mandatory evidence fields, save valid scenario analysis and save your
              behavioural assessment with a change-of-mind condition and designated challenger.
            </p>
            <div className="flex gap-3 flex-wrap mt-5">
              <Button variant="outline" asChild>
                <Link to="/evidence">
                  Evidence Room
                  <ArrowRight />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/bias">
                  Bias Check
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </section>
          <EvidenceChecklist p={p} />
        </div>
      ) : passing ? (
        <section className="pass-screen">
          <LockKeyhole size={32} className="text-moss" />
          <h2>Vote recorded and sealed</h2>
          <p className="subtitle">
            Pass the device to the next committee member. Previous votes remain hidden.
          </p>
          <Button className="mt-6" onClick={() => setPassing(false)}>
            I’m the next member
            <ArrowRight />
          </Button>
        </section>
      ) : (
        <div className="detail-columns">
          <form onSubmit={submit}>
            <h2 className="mb-5">Independent ballot</h2>
            <label className="field">
              Committee member
              <select required value={member} onChange={(e) => setMember(e.target.value)}>
                <option value="">Choose your name</option>
                {remaining.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <div className="flex flex-wrap gap-3 mb-6">
              {(["Invest", "Pass", "Revisit"] as const).map((v) => (
                <Button
                  key={v}
                  type="button"
                  variant="outline"
                  aria-pressed={choice === v}
                  className={choice === v ? "choice-selected" : ""}
                  onClick={() => setChoice(v)}
                >
                  {voteLabel(v)}
                </Button>
              ))}
            </div>
            <label className="field">
              Confidence level: {confidence}%
              <input
                type="range"
                min="0"
                max="100"
                value={confidence}
                onChange={(e) => setConfidence(Number(e.target.value))}
              />
            </label>
            <label className="field">
              Independent written explanation
              <textarea name="reason" required maxLength={2000} />
            </label>
            <label className="field">
              Most important investment risk
              <textarea name="risk" required maxLength={1500} />
            </label>
            <Button type="submit" disabled={!member || !choice}>
              Submit sealed ballot
              <Check />
            </Button>
          </form>
          <section className="pass-screen">
            <LockKeyhole size={28} className="text-gold" />
            <h2 className="mt-4">Results are sealed</h2>
            <p className="subtitle">
              {p.votes.length} of {committeeSize(p)} members have voted. No choices or written
              explanations are displayed until every required ballot is submitted.
            </p>
          </section>
        </div>
      )}
    </>
  );
}
function Results({ p }: { p: Proposal }) {
  const t = tally(p.votes);
  return (
    <section>
      <div className="metrics mt-5">
        {Object.entries(t).map(([name, n]) => (
          <div className="metric" key={name}>
            <div className="metric-label">{voteLabel(name)}</div>
            <div className="metric-value">{n}</div>
            <div className="metric-note">
              {p.votes.length ? Math.round((n / p.votes.length) * 100) : 0}% of committee votes
            </div>
          </div>
        ))}
        <div className="metric">
          <div className="metric-label">Group outcome</div>
          <div className="metric-value text-2xl">{voteLabel(result(p.votes))}</div>
          <div className="metric-note">Not an investment recommendation</div>
        </div>
      </div>
    </section>
  );
}
export function Report({ p }: { p: Proposal }) {
  const warnings = biasWarnings(p);
  const outcome = p.decision ?? result(p.votes);
  const r = p.analysis?.mode === "risk" ? riskMetrics(p.amount, p.analysis.scenarios) : null;
  const u = p.analysis?.mode === "uncertainty" ? uncertaintyMetrics(p.analysis.alternatives) : null;
  return (
    <>
      <div className="report-block">
        <div className="eyebrow">
          {p.demo ? "FICTIONAL DEMONSTRATION" : "CLUB DECISION"} · CHALLENGE F3
        </div>
        <h2>
          {p.asset} / {p.ticker}
        </h2>
        <p>
          {money(p.amount)} proposed · {p.horizon}-year horizon · {evidenceScore(p)}% evidence
          completeness
        </p>
      </div>
      <Results p={p} />
      <div className="report-block">
        <h3 className="font-medium">Hypothesis & objective</h3>
        <p>{p.hypothesis}</p>
        <p>{p.objective}</p>
      </div>
      <div className="report-block">
        <h3 className="font-medium">Evidence reviewed — links not independently verified</h3>
        {p.evidence.map((e) => (
          <p key={e.id}>
            <strong>
              {e.side}: {e.title}
            </strong>{" "}
            · {e.category} · {e.date ?? "Date missing"} — {e.relevance}
            <br />
            <span className="break-words">{e.url}</span>
          </p>
        ))}
      </div>
      <div className="report-block">
        <h3 className="font-medium">User assumptions: expected return and downside</h3>
        {r ? (
          <>
            <p>
              Expected return: {r.expectedPct.toFixed(2)}% · expected profit / loss:{" "}
              {money(r.profit)} · expected final value: {money(r.finalValue)}.
            </p>
            <p>
              Worst scenario loss: {money(r.worstLoss)} · probability of negative returns:{" "}
              {r.negativeProbability}%. Actual loss may be the full {money(p.amount)}.
            </p>
            {p.analysis?.scenarios.map((s) => (
              <p key={s.name}>
                {s.name}: {s.returnPct}% return at {s.probability}% probability.
              </p>
            ))}
          </>
        ) : u ? (
          <>
            <p>
              Uncertainty mode: no probabilities, so an expected return cannot be calculated.
              Maximax: {u.maximax.join(", ")}. Maximin: {u.maximin.join(", ")}. Minimax regret:{" "}
              {u.minimax.join(", ")}.
            </p>
            {u.rows.map((a) => (
              <p key={a.id}>
                {a.name}: {a.payoffs.map(money).join(" / ")}; worst payoff {money(a.worst)}; maximum
                regret {money(a.maxRegret)}.
              </p>
            ))}
          </>
        ) : (
          <p>Scenario analysis incomplete.</p>
        )}
      </div>
      <div className="report-block">
        <h3 className="font-medium">Behavioural bias review</h3>
        <p>
          {p.profile
            ? `Self-rated confidence: ${p.profile.confidence}%. Idea origin: ${p.profile.origin}. Challenger: ${p.profile.challenger}.`
            : "Assessment incomplete."}
        </p>
        <p>What would change the thesis: {p.profile?.changeMind ?? "Not recorded"}.</p>
        {warnings.length ? (
          warnings.map((w) => (
            <p key={w.name}>
              <strong>{w.name}:</strong> {w.explanation} {w.suggestion}
            </p>
          ))
        ) : (
          <p>No signals identified in self-reported answers. Not a psychological diagnosis.</p>
        )}
      </div>
      <div className="report-block">
        <h3 className="font-medium">Independent reasoning & unresolved risks</h3>
        {p.votes.map((v) => (
          <p key={v.name}>
            <strong>
              {v.name}: {voteLabel(v.choice)} · {v.confidence ?? "Not recorded"}% confidence
            </strong>
            <br />
            {v.reason}
            <br />
            Main unresolved risk: {v.risk ?? "Not recorded"}
            {v.choice !== outcome && (
              <>
                <br />
                <em>Minority / alternative opinion</em>
              </>
            )}
          </p>
        ))}
      </div>
      <div className="report-block">
        <h3 className="font-medium">Decisions requiring further research</h3>
        <p>
          {outcome === "Revisit"
            ? "The committee has no absolute majority. Defer and address the unresolved risks before reassessment."
            : p.votes.some((v) => v.choice === "Revisit")
              ? "Some members requested more research. Their concerns remain part of the record."
              : "No defer ballots; review minority concerns and all recorded risks regardless."}
        </p>
        {p.conclusion && (
          <p>
            <strong>Final group reasoning:</strong> {p.conclusion}
          </p>
        )}
        <p>
          Recorded: {p.completedAt ?? "Draft"} · Reassessment: {p.reassessAt ?? "Not scheduled"}
        </p>
        <p>Later hypothesis outcome: {p.laterOutcome ?? "Not reviewed yet"}</p>
      </div>
    </>
  );
}
export function Verdict({ p, update }: Props) {
  const [reason, setReason] = useState("");
  const [date, setDate] = useState("");
  useEffect(() => {
    setReason("");
    setDate("");
  }, [p.id]);
  if (!votingComplete(p))
    return (
      <div className="pass-screen">
        <LockKeyhole size={30} className="text-moss" />
        <h2>Final Verdict is locked</h2>
        <p className="subtitle">
          All {committeeSize(p)} committee members must submit an independent ballot before results
          or report details are revealed.
        </p>
        <Button asChild className="mt-5">
          <Link to="/voting">
            Return to Voting Room
            <ArrowRight />
          </Link>
        </Button>
      </div>
    );
  return (
    <section>
      <div className="section-head">
        <h2>Consolidated decision report</h2>
        <div className="flex gap-2 no-print">
          <Button
            variant="outline"
            onClick={() =>
              download(
                `VERDICT-${p.ticker}.json`,
                JSON.stringify(
                  { ...p, biasWarnings: biasWarnings(p), evidenceCompleteness: evidenceScore(p) },
                  null,
                  2,
                ),
              )
            }
          >
            <Download />
            Download
          </Button>
          <Button variant="ghost" onClick={() => window.print()}>
            <FileText />
            Print
          </Button>
        </div>
      </div>
      <Report p={p} />
      {p.status !== "Completed" && (
        <form
          className="editor mt-7 no-print"
          onSubmit={(e) => {
            e.preventDefault();
            if (!canFinalise(p) || !reason.trim() || !date) return;
            update({
              ...p,
              status: "Completed",
              decision: result(p.votes),
              conclusion: reason.trim(),
              completedAt: new Date().toISOString().slice(0, 10),
              reassessAt: date,
            });
          }}
        >
          <label className="field">
            Final group reasoning
            <textarea
              required
              maxLength={3000}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>
          <label className="field">
            Reassessment date
            <input
              type="date"
              required
              min={new Date().toISOString().slice(0, 10)}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          {!canFinalise(p) && (
            <p className="text-destructive mb-4">
              Mandatory evidence or bias fields are incomplete. Revisit the checklist before
              finalising.
            </p>
          )}
          <Button type="submit" disabled={!canFinalise(p) || !reason.trim() || !date}>
            <Scale />
            Finalise & save in journal
          </Button>
        </form>
      )}
    </section>
  );
}
export function Journal({
  proposals,
  update,
}: {
  proposals: Proposal[];
  update: (p: Proposal) => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      {!proposals.length && (
        <div className="empty">Finalise a committee verdict to start your decision journal.</div>
      )}
      {proposals.map((p) => (
        <section className="completed-section" key={p.id}>
          <div className="section-head">
            <div>
              <h2>{p.asset}</h2>
              <p className="asset-meta">
                {p.ticker} · {p.completedAt} ·{" "}
                {p.demo ? "Fictional demonstration" : "Club decision"}
              </p>
            </div>
            <span className="status">{voteLabel(p.decision ?? "Revisit")}</span>
            <Button variant="outline" onClick={() => setOpen(open === p.id ? null : p.id)}>
              {open === p.id ? "Close report" : "Read reasoning"}
              <ArrowRight />
            </Button>
          </div>
          <p className="subtitle">{p.conclusion}</p>
          {open === p.id && (
            <>
              <Report p={p} />
              <form
                className="editor mt-6 no-print"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  update({
                    ...p,
                    reassessAt: String(f.get("date")),
                    laterOutcome: String(f.get("outcome")).trim(),
                  });
                }}
              >
                <h2 className="mb-5">Reassess the original hypothesis</h2>
                <label className="field">
                  Reassessment date
                  <input type="date" name="date" required defaultValue={p.reassessAt} />
                </label>
                <label className="field">
                  Was the hypothesis supported by later outcomes?
                  <textarea
                    aria-label="Was the hypothesis supported by later outcomes?"
                    name="outcome"
                    required
                    defaultValue={p.laterOutcome}
                    placeholder="Supported, contradicted, or inconclusive — record the evidence."
                  />
                </label>
                <Button type="submit">
                  <Check />
                  Save reassessment
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="ml-3"
                  onClick={() => download(`VERDICT-${p.ticker}.json`, JSON.stringify(p, null, 2))}
                >
                  <Download />
                  Export
                </Button>
              </form>
            </>
          )}
        </section>
      ))}
    </>
  );
}

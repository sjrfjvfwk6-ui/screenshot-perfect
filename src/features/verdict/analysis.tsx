import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Plus, Trash2, ShieldCheck } from "lucide-react";
import {
  biasWarnings,
  checklist,
  defaultAlternatives,
  defaultScenarios,
  evidenceScore,
  money,
  riskMetrics,
  uncertaintyMetrics,
  type Alternative,
  type BiasProfile,
  type Proposal,
  type Scenario,
} from "./model";
type Props = { p: Proposal; update: (p: Proposal) => void };
export function EvidenceChecklist({ p }: { p: Proposal }) {
  return (
    <section className="checklist">
      <div className="section-head">
        <h3 className="font-medium">Evidence completeness</h3>
        <strong className="text-moss">{evidenceScore(p)}%</strong>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        Five equally weighted checkpoints (20% each). A completeness heuristic, not a quality or
        accuracy rating. A hypothesis should name a measurable outcome that can be disproved.
      </p>
      {checklist(p).map((c) => (
        <div className="checklist-line" key={c.label}>
          <span className={c.done ? "check-done" : "check-missing"}>
            {c.done ? <Check size={12} /> : <span>—</span>}
          </span>
          <span>{c.label}</span>
        </div>
      ))}
      <p className="text-[11px] text-muted-foreground mt-4">
        Source links are user-provided and have not been independently verified.
      </p>
    </section>
  );
}
export function RiskLab({ p, update }: Props) {
  const [mode, setMode] = useState<"risk" | "uncertainty">(p.analysis?.mode ?? "risk");
  const [amount, setAmount] = useState(p.amount);
  const [scenarios, setScenarios] = useState<Scenario[]>(p.analysis?.scenarios ?? defaultScenarios);
  const [alts, setAlts] = useState<Alternative[]>(p.analysis?.alternatives ?? defaultAlternatives);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    setMode(p.analysis?.mode ?? "risk");
    setAmount(p.amount);
    setScenarios(p.analysis?.scenarios ?? defaultScenarios);
    setAlts(p.analysis?.alternatives ?? defaultAlternatives);
    setSaved(false);
  }, [p.id]);
  const r = riskMetrics(amount, scenarios),
    u = uncertaintyMetrics(alts);
  const total = scenarios.reduce((a, s) => a + s.probability, 0);
  const disabled = p.status === "Completed";
  return (
    <>
      <div className="flex gap-2 flex-wrap mb-6" role="group" aria-label="Decision model">
        <Button
          variant={mode === "risk" ? "default" : "outline"}
          onClick={() => {
            setMode("risk");
            setSaved(false);
          }}
        >
          Under risk
        </Button>
        <Button
          variant={mode === "uncertainty" ? "default" : "outline"}
          onClick={() => {
            setMode("uncertainty");
            setSaved(false);
          }}
        >
          Under uncertainty
        </Button>
      </div>
      <div className="demo-banner">
        <ShieldCheck />
        <span>
          All inputs are user assumptions, not financial forecasts. Payoffs exclude fees, taxes and
          inflation. No model is an investment recommendation.
        </span>
      </div>
      {mode === "risk" ? (
        <>
          <div className="detail-columns">
            <section>
              <h2 className="mb-5">Decisions under risk</h2>
              <label className="field">
                Investment amount (USD)
                <input
                  type="number"
                  min="1"
                  max="1000000000"
                  value={amount}
                  disabled={disabled}
                  onChange={(e) => {
                    setAmount(Number(e.target.value));
                    setSaved(false);
                  }}
                />
              </label>
              <div className="table-scroll">
                <table className="analysis-table">
                  <thead>
                    <tr>
                      <th>Scenario</th>
                      <th>Return %</th>
                      <th>Probability %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scenarios.map((s, i) => (
                      <tr key={s.name}>
                        <th>{s.name}</th>
                        <td>
                          <input
                            aria-label={`${s.name} return`}
                            type="number"
                            min="-100"
                            max="10000"
                            value={s.returnPct}
                            disabled={disabled}
                            onChange={(e) => {
                              setScenarios(
                                scenarios.map((v, j) =>
                                  j === i ? { ...v, returnPct: Number(e.target.value) } : v,
                                ),
                              );
                              setSaved(false);
                            }}
                          />
                        </td>
                        <td>
                          <input
                            aria-label={`${s.name} probability`}
                            type="number"
                            min="0"
                            max="100"
                            value={s.probability}
                            disabled={disabled}
                            onChange={(e) => {
                              setScenarios(
                                scenarios.map((v, j) =>
                                  j === i ? { ...v, probability: Number(e.target.value) } : v,
                                ),
                              );
                              setSaved(false);
                            }}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p
                role="status"
                className={`mt-4 text-xs ${total === 100 ? "text-moss" : "text-destructive"}`}
              >
                Probability total: {total}% {total !== 100 ? "— must add up to 100%." : ""}
              </p>
              {!r && (
                <p role="alert" className="text-destructive mt-3">
                  Enter a positive amount, returns of at least −100%, and probabilities from 0–100
                  totalling 100%.
                </p>
              )}
              <div className="theory-note">
                <h3>Expected value</h3>
                <p>
                  Weight each possible return by its probability: E(r) = Σ(return × probability /
                  100). This long-run average is not an outcome guaranteed for a single investment.
                </p>
              </div>
            </section>
            <section>
              <h2 className="mb-5">Calculated outcomes</h2>
              {r ? (
                <>
                  <div className="report-block">
                    <span>Expected percentage return</span>
                    <div className="model-value" data-testid="expected-return">
                      {r.expectedPct.toFixed(2)}%
                    </div>
                  </div>
                  <div className="report-block">
                    <span>Expected profit / loss</span>
                    <div className="model-value">{money(r.profit)}</div>
                  </div>
                  <div className="report-block">
                    <span>Expected final value</span>
                    <div className="model-value">{money(r.finalValue)}</div>
                  </div>
                  <div className="report-block flex justify-between">
                    <span>Worst-case monetary loss</span>
                    <strong>{money(r.worstLoss)}</strong>
                  </div>
                  <div className="report-block flex justify-between">
                    <span>Probability of negative returns</span>
                    <strong>{r.negativeProbability}%</strong>
                  </div>
                  <p className="subtitle text-xs">
                    Worst case reflects your three assumptions. Actual losses can reach the full
                    investment amount.
                  </p>
                </>
              ) : (
                <div className="empty">Valid assumptions are required to calculate outcomes.</div>
              )}
            </section>
          </div>
          {r && (
            <section className="completed-section">
              <h2 className="mb-4">Possible profit / loss</h2>
              <svg
                className="chart"
                viewBox="0 0 660 175"
                role="img"
                aria-label="Comparison of pessimistic, base-case and optimistic profit or loss"
              >
                <line x1="30" y1="82" x2="640" y2="82" />
                {scenarios.map((s, i) => {
                  const v = (amount * s.returnPct) / 100;
                  const max = Math.max(
                    1,
                    ...scenarios.map((c) => Math.abs((amount * c.returnPct) / 100)),
                  );
                  const h = (Math.abs(v) / max) * 57;
                  return (
                    <g key={s.name}>
                      <rect
                        x={85 + i * 185}
                        y={v >= 0 ? 82 - h : 82}
                        width="100"
                        height={h}
                        fill={v >= 0 ? "var(--moss)" : "var(--gold)"}
                      />
                      <text x={135 + i * 185} y="161" textAnchor="middle">
                        {s.name}: {money(v)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </section>
          )}
        </>
      ) : (
        <>
          <h2 className="mb-3">Decisions under uncertainty</h2>
          <p className="subtitle mb-6">
            Compare monetary payoffs (USD) across market conditions. No probabilities are required.
            Cash starts at zero nominal profit; you may edit that assumption.
          </p>
          <div className="table-scroll">
            <table className="analysis-table">
              <thead>
                <tr>
                  <th>Investment alternative</th>
                  <th>Falling market</th>
                  <th>Stable market</th>
                  <th>Rising market</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {alts.map((a, i) => (
                  <tr key={a.id}>
                    <td>
                      <input
                        aria-label={`Alternative ${i + 1} name`}
                        value={a.name}
                        disabled={disabled}
                        maxLength={80}
                        onChange={(e) => {
                          setAlts(
                            alts.map((x) => (x.id === a.id ? { ...x, name: e.target.value } : x)),
                          );
                          setSaved(false);
                        }}
                      />
                    </td>
                    {a.payoffs.map((value, j) => (
                      <td key={j}>
                        <input
                          type="number"
                          aria-label={`${a.name} ${["falling", "stable", "rising"][j]} payoff`}
                          value={value}
                          disabled={disabled}
                          onChange={(e) => {
                            setAlts(
                              alts.map((x) => {
                                if (x.id !== a.id) return x;
                                const payoffs: [number, number, number] = [...x.payoffs];
                                if (j === 0 || j === 1 || j === 2)
                                  payoffs[j] = Number(e.target.value);
                                return { ...x, payoffs };
                              }),
                            );
                            setSaved(false);
                          }}
                        />
                      </td>
                    ))}
                    <td>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${a.name}`}
                        disabled={disabled || alts.length <= 2}
                        onClick={() => {
                          setAlts(alts.filter((x) => x.id !== a.id));
                          setSaved(false);
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button
            variant="outline"
            className="mt-4"
            disabled={disabled || alts.length >= 10}
            onClick={() => {
              setAlts([
                ...alts,
                {
                  id: crypto.randomUUID(),
                  name: `Alternative ${alts.length + 1}`,
                  payoffs: [0, 0, 0],
                },
              ]);
              setSaved(false);
            }}
          >
            <Plus />
            Add alternative
          </Button>
          {u && (
            <>
              <div className="model-grid mt-7">
                <div className="theory-note">
                  <h3>Maximax</h3>
                  <strong>{u.maximax.join(" / ")}</strong>
                  <p>
                    Optimistic approach: choose the highest possible payoff.{" "}
                    {Math.max(...u.rows.map((a) => a.best))} USD.
                  </p>
                </div>
                <div className="theory-note">
                  <h3>Maximin</h3>
                  <strong>{u.maximin.join(" / ")}</strong>
                  <p>
                    Cautious approach: choose the best worst-case payoff.{" "}
                    {Math.max(...u.rows.map((a) => a.worst))} USD.
                  </p>
                </div>
                <div className="theory-note">
                  <h3>Minimax regret</h3>
                  <strong>{u.minimax.join(" / ")}</strong>
                  <p>
                    Choose the lowest maximum opportunity loss.{" "}
                    {Math.min(...u.rows.map((a) => a.maxRegret))} USD.
                  </p>
                </div>
              </div>
              <h2 className="mt-7 mb-4">Regret matrix</h2>
              <div className="table-scroll">
                <table className="analysis-table">
                  <thead>
                    <tr>
                      <th>Alternative</th>
                      <th>Falling</th>
                      <th>Stable</th>
                      <th>Rising</th>
                      <th>Max regret</th>
                    </tr>
                  </thead>
                  <tbody>
                    {u.rows.map((a) => (
                      <tr key={a.id}>
                        <th>{a.name}</th>
                        {a.regrets.map((v, i) => (
                          <td key={i}>{money(v)}</td>
                        ))}
                        <td>{money(a.maxRegret)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="subtitle">
                Regret = best payoff in a market condition minus the alternative’s payoff. Models
                can disagree because they favour upside, downside protection, or avoiding missed
                opportunities—not because one is universally correct. Tied alternatives are all
                shown.
              </p>
            </>
          )}
        </>
      )}
      <div className="mt-7 flex gap-4 items-center">
        <Button
          disabled={disabled || (mode === "risk" ? !r : !u) || alts.some((a) => !a.name.trim())}
          onClick={() => {
            update({ ...p, amount, analysis: { mode, scenarios, alternatives: alts } });
            setSaved(true);
          }}
        >
          <Check />
          Save analysis
        </Button>
        {saved && (
          <span role="status" className="text-moss text-xs">
            Analysis saved.
          </span>
        )}
      </div>
    </>
  );
}
const initialProfile: BiasProfile = {
  confidence: 50,
  origin: "Independent research",
  independent: true,
  changeMind: "",
  urgency: false,
  priceDriven: false,
  challenger: "",
};
export function BiasCheck({ p, update }: Props) {
  const [profile, setProfile] = useState<BiasProfile>(p.profile ?? initialProfile);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    setProfile(p.profile ?? initialProfile);
    setSaved(false);
  }, [p.id]);
  const set = (patch: Partial<BiasProfile>) => {
    setProfile({ ...profile, ...patch });
    setSaved(false);
  };
  const preview = { ...p, profile };
  const warnings = biasWarnings(preview);
  const disabled = p.status === "Completed";
  return (
    <div className="detail-columns">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          update({
            ...p,
            profile,
            bias: [
              profile.confidence <= evidenceScore(p) + 20,
              profile.independent,
              !!profile.changeMind.trim(),
              !profile.urgency && !profile.priceDriven,
              !!profile.challenger.trim(),
            ],
          });
          setSaved(true);
        }}
      >
        <h2 className="mb-6">Challenge your assumptions</h2>
        <label className="field">
          Confidence in this investment: {profile.confidence}%
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={profile.confidence}
            disabled={disabled}
            onChange={(e) => set({ confidence: Number(e.target.value) })}
          />
        </label>
        <label className="field">
          Where did the idea originate?
          <select
            value={profile.origin}
            disabled={disabled}
            onChange={(e) => set({ origin: e.target.value })}
          >
            {["Independent research", "Friends", "Social media influencers", "Group chats"].map(
              (x) => (
                <option key={x}>{x}</option>
              ),
            )}
          </select>
        </label>
        <Binary
          label="Would you still consider it if nobody else supported it?"
          value={profile.independent}
          disabled={disabled}
          set={(v) => set({ independent: v })}
        />
        <label className="field">
          What evidence would make you change your mind?
          <textarea
            required
            value={profile.changeMind}
            disabled={disabled}
            onChange={(e) => set({ changeMind: e.target.value })}
          />
        </label>
        <Binary
          label="Do you feel pressure to invest immediately?"
          value={profile.urgency}
          disabled={disabled}
          set={(v) => set({ urgency: v })}
        />
        <Binary
          label="Are recent price increases your primary motivation?"
          value={profile.priceDriven}
          disabled={disabled}
          set={(v) => set({ priceDriven: v })}
        />
        <label className="field">
          Designated challenger (member name)
          <input
            required
            value={profile.challenger}
            disabled={disabled}
            onChange={(e) => set({ challenger: e.target.value })}
          />
        </label>
        <p className="text-xs text-muted-foreground mb-5">
          This member should challenge assumptions before sealed, independent written voting. Naming
          someone does not prove an independent review took place.
        </p>
        <Button
          type="submit"
          disabled={disabled || !profile.changeMind.trim() || !profile.challenger.trim()}
        >
          <Check />
          Save assessment
        </Button>
        {saved && (
          <p role="status" className="subtitle">
            Personalised assessment saved.
          </p>
        )}
      </form>
      <section>
        <EvidenceChecklist p={p} />
        <div className="mt-7">
          <div className="section-head">
            <h2>Potential bias signals</h2>
            <span className="status">{warnings.length} signals</span>
          </div>
          <p className="text-xs text-muted-foreground mb-5">
            Confidence vs evidence uses a 20-point threshold. This transparent heuristic is not a
            psychological diagnosis.
          </p>
          {warnings.length ? (
            warnings.map((w) => (
              <div className="theory-note" key={w.name}>
                <h3>{w.name}</h3>
                <p>{w.explanation}</p>
                <p>
                  <strong>Next step:</strong> {w.suggestion}
                </p>
              </div>
            ))
          ) : (
            <div className="theory-note">
              <h3>No warning signals from these answers</h3>
              <p>
                Biases may still be present. Seek a strong counterargument and independent peer
                review.
              </p>
            </div>
          )}
          <div className="theory-note">
            <h3>Confirmation bias & groupthink safeguards</h3>
            <p>
              Voting requires supporting and contradicting evidence, a saved change-of-mind
              condition, a designated challenger, and independent written reasoning from every
              member.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
function Binary({
  label,
  value,
  set,
  disabled,
}: {
  label: string;
  value: boolean;
  set: (v: boolean) => void;
  disabled: boolean;
}) {
  return (
    <fieldset className="mb-5">
      <legend className="text-xs mb-3">{label}</legend>
      <div className="flex gap-3">
        {[true, false].map((v) => (
          <Button
            key={String(v)}
            type="button"
            variant="outline"
            disabled={disabled}
            className={value === v ? "choice-selected" : ""}
            aria-pressed={value === v}
            onClick={() => set(v)}
          >
            {v ? "Yes" : "No"}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

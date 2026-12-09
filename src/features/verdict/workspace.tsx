import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
  type FormEvent,
} from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ArrowRight,
  Plus,
  LayoutDashboard,
  FileText,
  BookOpen,
  FlaskConical,
  Brain,
  Vote as VoteIcon,
  Scale,
  History,
  ShieldCheck,
  Info,
  ChevronRight,
  Menu,
  X,
  Trash2,
  Pencil,
  Download,
  Check,
  Users,
  TrendingUp,
  Clock,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { RiskLab, BiasCheck, EvidenceChecklist } from "./analysis";
import { VotingRoom, Verdict, Journal } from "./decisions";
import {
  exportAllowed,
  evidenceScore,
  voteLabel,
  biasQuestions,
  completeness,
  demoProposals,
  money,
  result,
  scenarioValue,
  storageKey,
  tally,
  type Proposal,
  type Evidence,
} from "./model";

type Store = {
  proposals: Proposal[];
  update: (p: Proposal) => void;
  remove: (id: string) => void;
  ready: boolean;
  error: string;
  selected: string;
  select: (id: string) => void;
};
const Context = createContext<Store | null>(null);
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState("nvidia");
  const [proposals, setProposals] = useState<Proposal[]>(demoProposals);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      const savedSelection = localStorage.getItem(storageKey + "-selection");
      if (savedSelection) setSelected(savedSelection);
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (
          !Array.isArray(parsed) ||
          !parsed.every(
            (p) =>
              p &&
              typeof p.id === "string" &&
              typeof p.asset === "string" &&
              typeof p.amount === "number" &&
              Array.isArray(p.evidence) &&
              Array.isArray(p.votes) &&
              Array.isArray(p.bias),
          )
        )
          throw new Error("Invalid saved workspace");
        setProposals(parsed as Proposal[]);
      }
    } catch {
      setError(
        "Saved data could not be read. Demonstration data is shown; export it before replacing your saved workspace.",
      );
    }
    setReady(true);
  }, []);
  const save = (next: Proposal[]) => {
    setProposals(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setError("");
    } catch {
      setError("Your browser could not save changes. Export your workspace to keep a backup.");
    }
  };
  return (
    <Context.Provider
      value={{
        proposals,
        ready,
        error,
        selected,
        select: (id) => {
          setSelected(id);
          try {
            localStorage.setItem(storageKey + "-selection", id);
          } catch {}
        },
        update: (p) =>
          save(
            proposals.some((x) => x.id === p.id)
              ? proposals.map((x) => (x.id === p.id ? p : x))
              : [p, ...proposals],
          ),
        remove: (id) => save(proposals.filter((x) => x.id !== id)),
      }}
    >
      {children}
    </Context.Provider>
  );
}
function useStore() {
  const s = useContext(Context);
  if (!s) throw new Error("Workspace provider missing");
  return s;
}
const nav = [
  { name: "Dashboard", path: "/" as const, icon: LayoutDashboard },
  { name: "Investment Proposals", path: "/proposals" as const, icon: FileText },
  { name: "Evidence Room", path: "/evidence" as const, icon: BookOpen },
  { name: "Risk Laboratory", path: "/risk" as const, icon: FlaskConical },
  { name: "Bias Check", path: "/bias" as const, icon: Brain },
  { name: "Voting Room", path: "/voting" as const, icon: VoteIcon },
  { name: "Final Verdict", path: "/verdict" as const, icon: Scale },
  { name: "Decision Journal", path: "/journal" as const, icon: History },
];
export type Section =
  | "Dashboard"
  | "Investment Proposals"
  | "Evidence Room"
  | "Risk Laboratory"
  | "Bias Check"
  | "Voting Room"
  | "Final Verdict"
  | "Decision Journal";
const descriptions: Record<Section, string> = {
  Dashboard: "A clear view of your club’s investment thinking.",
  "Investment Proposals": "Every good decision starts with a testable hypothesis.",
  "Evidence Room": "Build the case. Challenge the case. Follow the evidence.",
  "Risk Laboratory": "Explore what could happen before deciding what should happen.",
  "Bias Check": "Challenge your thinking, not just the numbers.",
  "Voting Room": "Independent perspectives. One considered decision.",
  "Final Verdict": "Bring the evidence, risks and reasoning together.",
  "Decision Journal": "A record of what you decided—and why.",
};
function download(name: string, content: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
export function Workspace({ section }: { section: Section }) {
  const store = useStore();
  const [mobile, setMobile] = useState(false);
  const selected = store.selected;
  const setSelected = store.select;
  const [editing, setEditing] = useState<Proposal | null>(null);
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState("");
  const p = store.proposals.find((x) => x.id === selected) ?? store.proposals[0];
  const active = store.proposals.filter((x) => x.status !== "Completed");
  const completed = store.proposals.filter((x) => x.status === "Completed");
  const openCreate = () => {
    setEditing(null);
    setCreating(true);
  };
  return (
    <div className="workspace">
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <div className="flex items-center justify-between">
          <Link to="/" className="brand">
            <Scale size={29} strokeWidth={1.4} />
            VERDICT
          </Link>
          <Button
            className="mobile-menu"
            variant="ghost"
            size="icon"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
          >
            <X />
          </Button>
        </div>
        <div className="brand-caption">EVIDENCE OVER EMOTION</div>
        <div className="nav-label">Workspace</div>
        <nav aria-label="Main navigation">
          {nav.map((n, i) => (
            <div key={n.path}>
              {i === 6 && <div className="nav-label">Decisions</div>}
              <Link
                to={n.path}
                className={`nav-item ${section === n.name ? "active" : ""}`}
                onClick={() => setMobile(false)}
                aria-current={section === n.name ? "page" : undefined}
              >
                <n.icon strokeWidth={1.6} />
                {n.name}
              </Link>
            </div>
          ))}
        </nav>
        <div className="club">
          <div className="flex gap-11 items-center">
            <div className="club-avatar">V</div>
            <div>
              <div className="text-xs">University Investment Club</div>
              <div className="mt-1 text-[10px] text-gold">Shared-device workspace</div>
            </div>
          </div>
          <div className="mt-6 text-[10px] text-gold flex items-center gap-2">
            <ShieldCheck size={13} /> Your thinking. Your data.
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <Button
              className="mobile-menu"
              variant="ghost"
              size="icon"
              onClick={() => setMobile(true)}
              aria-label="Open navigation"
            >
              <Menu />
            </Button>
            <span className="text-xs text-muted-foreground">
              Workspace <span className="mx-3 text-border">/</span>{" "}
              <span className="text-foreground">{section}</span>
            </span>
          </div>
          <div className="flex items-center gap-6">
            <span className="local-badge">
              <span className="dot" /> Local workspace
            </span>
            <div className="club-avatar">VC</div>
          </div>
        </header>
        <main className="main-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">INVEST WITH EVIDENCE. NOT EMOTION.</div>
              <h1>{section === "Dashboard" ? "Your decision dashboard" : section}</h1>
              <p className="subtitle">{descriptions[section]}</p>
            </div>
            {(section === "Dashboard" || section === "Investment Proposals") && (
              <Button size="lg" onClick={openCreate}>
                <Plus /> New proposal
              </Button>
            )}
          </div>
          <div className="demo-banner">
            <Info />
            <span>
              Demo workspace · Fictional examples, not live market data. For educational use only.
            </span>
          </div>
          {store.error && (
            <p role="alert" className="mb-5 text-destructive">
              {store.error}
            </p>
          )}
          {!store.ready ? (
            <p>Opening your workspace…</p>
          ) : creating ? (
            <ProposalForm
              initial={editing}
              onCancel={() => setCreating(false)}
              onSave={(v) => {
                store.update(v);
                setSelected(v.id);
                setCreating(false);
              }}
            />
          ) : (
            <>
              {section === "Dashboard" && (
                <>
                  <div className="metrics">
                    <Metric
                      label="Active proposals"
                      value={String(active.length).padStart(2, "0")}
                      note="Opportunities under consideration"
                      icon={<FileText size={15} />}
                    />
                    <Metric
                      label="Pending decisions"
                      value={String(active.filter((x) => x.status === "Voting").length).padStart(
                        2,
                        "0",
                      )}
                      note="Ready for a collective decision"
                      icon={<Clock size={15} />}
                    />
                    <Metric
                      label="Evidence completeness"
                      value={`${active.length ? Math.round(active.reduce((a, x) => a + evidenceScore(x), 0) / active.length) : 0}%`}
                      note="Across your active proposals"
                      icon={<BookOpen size={15} />}
                    />
                    <Metric
                      label="Completed decisions"
                      value={String(completed.length).padStart(2, "0")}
                      note="Reasoning recorded in your journal"
                      icon={<ShieldCheck size={15} />}
                    />
                  </div>
                  <div className="dashboard-grid">
                    <section>
                      <div className="section-head">
                        <h2>Active proposals</h2>
                        <Button variant="link" size="sm" asChild>
                          <Link to="/proposals">
                            View all <ArrowRight />
                          </Link>
                        </Button>
                      </div>
                      {active.length ? (
                        active.slice(0, 3).map((x) => (
                          <ProposalRow
                            key={x.id}
                            p={x}
                            onOpen={() => {
                              setSelected(x.id);
                              setEditing(x);
                              setCreating(true);
                            }}
                          />
                        ))
                      ) : (
                        <Empty text="No active proposals. Create your first investment hypothesis." />
                      )}
                    </section>
                    <aside className="dashboard-aside">
                      <div className="chart-section">
                        <div className="section-head">
                          <h2>Decision readiness</h2>
                          <span className="section-kicker">Current workspace</span>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="model-value">
                            {active.length
                              ? Math.round(
                                  active.reduce((a, x) => a + evidenceScore(x), 0) / active.length,
                                )
                              : 0}
                            %
                          </span>
                          <span className="text-[10px] text-moss">average completeness</span>
                        </div>
                        <ReadinessChart proposals={active} />
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                          <span className="dot" /> Five equally weighted evidence checkpoints
                        </div>
                      </div>
                      <div className="quote-section">
                        <Brain size={20} className="text-gold mb-4" strokeWidth={1.3} />
                        <p className="quote">
                          “The most important investment you can make is in your own thinking.”
                        </p>
                        <p className="quote-caption">A reminder from VERDICT</p>
                        <Button variant="link" className="px-0 mt-4" asChild>
                          <Link to="/bias">
                            Check your biases <ArrowUpRight />
                          </Link>
                        </Button>
                      </div>
                    </aside>
                  </div>
                  <section className="completed-section">
                    <div className="section-head">
                      <h2>Recently completed</h2>
                      <Button variant="link" size="sm" asChild>
                        <Link to="/journal">
                          Open journal <ArrowRight />
                        </Link>
                      </Button>
                    </div>
                    {completed.slice(0, 2).map((x) => (
                      <div className="completed-row" key={x.id}>
                        <div className="asset-mark">{x.ticker.slice(0, 1)}</div>
                        <div className="flex-1">
                          <div className="asset-name">{x.asset}</div>
                          <div className="asset-meta">
                            {x.ticker} · {x.completedAt} ·{" "}
                            {x.demo ? "Fictional demo" : "Club decision"}
                          </div>
                        </div>
                        <span className="status flex gap-2 items-center">
                          <Check size={11} />
                          {voteLabel(x.decision ?? "Revisit")}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`View ${x.asset} verdict`}
                          asChild
                        >
                          <Link to="/journal">
                            <ArrowUpRight />
                          </Link>
                        </Button>
                      </div>
                    ))}
                    {!completed.length && <Empty text="Completed decisions will appear here." />}
                  </section>
                </>
              )}
              {section === "Investment Proposals" && (
                <>
                  <label className="field max-w-sm">
                    Search proposals
                    <input
                      placeholder="Asset or ticker…"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </label>
                  {store.proposals
                    .filter((x) =>
                      `${x.asset} ${x.ticker}`.toLowerCase().includes(query.toLowerCase()),
                    )
                    .map((x) => (
                      <div key={x.id}>
                        <ProposalRow
                          p={x}
                          onOpen={() => {
                            setEditing(x);
                            setCreating(true);
                          }}
                        />
                        <div className="flex justify-end gap-2 mb-6">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditing(x);
                              setCreating(true);
                            }}
                          >
                            <Pencil />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (
                                window.confirm(`Delete ${x.asset} and all its evidence and votes?`)
                              )
                                store.remove(x.id);
                            }}
                          >
                            <Trash2 />
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                  {!store.proposals.filter((x) =>
                    `${x.asset} ${x.ticker}`.toLowerCase().includes(query.toLowerCase()),
                  ).length && <Empty text="No proposals found." />}
                </>
              )}
              {section !== "Dashboard" &&
                section !== "Investment Proposals" &&
                section !== "Decision Journal" && (
                  <>
                    <div
                      className="process-trail no-print"
                      aria-label="Investment analysis process"
                    >
                      {nav.slice(1, 7).map((n, i) => (
                        <Link
                          key={n.path}
                          to={n.path}
                          className={section === n.name ? "current" : ""}
                        >
                          <span>{String(i + 1).padStart(2, "0")}</span>
                          {["Proposal", "Evidence", "Risk", "Bias Check", "Voting", "Verdict"][i]}
                          <ChevronRight size={12} />
                        </Link>
                      ))}
                    </div>
                    {p ? (
                      <>
                        <div className="detail-band">
                          <div>
                            <div className="asset-name">
                              {p.asset}{" "}
                              <span className="text-muted-foreground font-normal">
                                / {p.ticker}
                              </span>
                            </div>
                            <p className="asset-meta">
                              {money(p.amount)} · {p.horizon}-year horizon ·{" "}
                              {p.demo ? "Fictional demo" : "Your proposal"}
                            </p>
                          </div>
                          <select
                            aria-label="Select proposal"
                            className="selector"
                            value={p.id}
                            onChange={(e) => setSelected(e.target.value)}
                          >
                            {store.proposals.map((x) => (
                              <option key={x.id} value={x.id}>
                                {x.ticker} — {x.asset}
                              </option>
                            ))}
                          </select>
                        </div>
                        {section === "Evidence Room" && (
                          <EvidenceRoom key={p.id} p={p} update={store.update} />
                        )}
                        {section === "Risk Laboratory" && (
                          <RiskLab key={p.id} p={p} update={store.update} />
                        )}
                        {section === "Bias Check" && (
                          <BiasCheck key={p.id} p={p} update={store.update} />
                        )}
                        {section === "Voting Room" && (
                          <VotingRoom key={p.id} p={p} update={store.update} />
                        )}
                        {section === "Final Verdict" && (
                          <Verdict key={p.id} p={p} update={store.update} />
                        )}
                      </>
                    ) : (
                      <Empty text="Create an investment proposal to begin." />
                    )}
                  </>
                )}
              {section === "Decision Journal" && (
                <Journal proposals={completed} update={store.update} />
              )}
            </>
          )}
          <footer className="footer">
            <span>VERDICT · Challenge F3 · Evidence over emotion.</span>
            <span>Educational use only. No investment advice.</span>
            <Button
              variant="link"
              size="sm"
              className="h-auto p-0 text-[10px] no-print"
              disabled={!exportAllowed(store.proposals)}
              title={
                !exportAllowed(store.proposals)
                  ? "Workspace export unlocks when all pending committee ballots are complete."
                  : "Export workspace backup"
              }
              onClick={() =>
                download("verdict-workspace.json", JSON.stringify(store.proposals, null, 2))
              }
            >
              <Download /> Export workspace
            </Button>
          </footer>
        </main>
      </div>
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return <div className="empty">{text}</div>;
}
function Metric({
  label,
  value,
  note,
  icon,
}: {
  label: string;
  value: string;
  note: string;
  icon: ReactNode;
}) {
  return (
    <div className="metric">
      <div className="metric-label">
        {label}
        {icon}
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-note">{note}</div>
    </div>
  );
}
function ProposalRow({ p, onOpen }: { p: Proposal; onOpen: () => void }) {
  return (
    <article className="proposal-row">
      <div className="flex gap-3 items-center">
        <div className="asset-mark">
          {p.ticker === "NVDA"
            ? "N"
            : p.ticker === "VOO"
              ? "V"
              : p.ticker === "COIN"
                ? "C"
                : p.ticker.slice(0, 1)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="asset-name">{p.asset}</div>
          <div className="asset-meta">
            {p.ticker} <span className="mx-1">·</span> {p.sector} {p.demo && "· Demo"}
          </div>
        </div>
        <span className={`status ${p.status === "Voting" ? "voting" : ""}`}>
          {p.status === "Research"
            ? "In research"
            : p.status === "Voting"
              ? "Awaiting vote"
              : "Completed"}
        </span>
      </div>
      <div className="proposal-meta">
        <div>
          <span>Proposed amount</span>
          <strong>{money(p.amount)}</strong>
        </div>
        <div>
          <span>Investment horizon</span>
          <strong>{p.horizon} years</strong>
        </div>
        <div className="flex-1">
          <span>Evidence completeness</span>
          <div className="flex items-center gap-3 mt-2">
            <div className="progress-track flex-1">
              <progress
                className="progress-fill"
                max="100"
                value={evidenceScore(p)}
                aria-label={`${p.ticker} evidence completeness`}
              />
            </div>
            <span>{evidenceScore(p)}%</span>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onOpen} aria-label={`Open ${p.asset}`}>
          <ChevronRight />
        </Button>
      </div>
    </article>
  );
}
function ReadinessChart({ proposals }: { proposals: Proposal[] }) {
  const points = proposals.map(
    (p, i) =>
      `${45 + i * (235 / Math.max(1, proposals.length - 1))},${135 - evidenceScore(p) * 1.05}`,
  );
  return (
    <svg
      className="chart"
      viewBox="0 0 320 175"
      role="img"
      aria-label="Evidence completeness by active proposal"
    >
      <line x1="35" y1="30" x2="300" y2="30" />
      <line x1="35" y1="82" x2="300" y2="82" />
      <line x1="35" y1="135" x2="300" y2="135" />
      <text x="0" y="34">
        100
      </text>
      <text x="7" y="86">
        50
      </text>
      <text x="13" y="139">
        0
      </text>
      {points.length > 0 && (
        <>
          <polygon
            className="chart-area"
            points={`45,135 ${points.join(" ")} ${45 + (proposals.length - 1) * (235 / Math.max(1, proposals.length - 1))},135`}
          />
          <polyline points={points.join(" ")} />
        </>
      )}
      {proposals.map((p, i) => (
        <text
          key={p.id}
          x={45 + i * (235 / Math.max(1, proposals.length - 1))}
          y="158"
          textAnchor="middle"
        >
          {p.ticker}
        </text>
      ))}
    </svg>
  );
}
function ProposalForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: Proposal | null;
  onSave: (p: Proposal) => void;
  onCancel: () => void;
}) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    onSave({
      ...initial,
      id: initial?.id ?? crypto.randomUUID(),
      asset: String(f.get("asset")).trim(),
      ticker: String(f.get("ticker")).trim().toUpperCase(),
      amount: Number(f.get("amount")),
      horizon: Number(f.get("horizon")),
      hypothesis: String(f.get("hypothesis")).trim(),
      objective: String(f.get("objective")).trim(),
      sector: String(f.get("sector")).trim(),
      evidence: initial?.evidence ?? [],
      votes: initial?.votes ?? [],
      bias: initial?.bias ?? [],
      scenario: initial?.scenario ?? 5,
      status: initial?.status ?? "Research",
      demo: initial?.demo ?? false,
    });
  };
  return (
    <form className="editor" onSubmit={submit}>
      <h2 className="mb-6">{initial ? "Edit proposal" : "New investment proposal"}</h2>
      <div className="form-grid">
        <label className="field">
          Asset name
          <input name="asset" required maxLength={120} defaultValue={initial?.asset} />
        </label>
        <label className="field">
          Ticker
          <input name="ticker" required maxLength={15} defaultValue={initial?.ticker} />
        </label>
        <label className="field">
          Proposed amount (USD)
          <input
            name="amount"
            type="number"
            min="1"
            max="1000000000"
            step="0.01"
            required
            defaultValue={initial?.amount}
          />
        </label>
        <label className="field">
          Investment horizon (years)
          <input
            name="horizon"
            type="number"
            min="1"
            max="50"
            step="1"
            required
            defaultValue={initial?.horizon ?? 3}
          />
        </label>
        <label className="field full">
          Sector
          <input name="sector" required maxLength={80} defaultValue={initial?.sector} />
        </label>
        <label className="field full">
          Investment hypothesis
          <textarea
            name="hypothesis"
            required
            maxLength={3000}
            defaultValue={initial?.hypothesis}
          />
        </label>
        <label className="field full">
          Investment objective
          <textarea name="objective" required maxLength={3000} defaultValue={initial?.objective} />
        </label>
      </div>
      <div className="flex gap-3">
        <Button type="submit">
          <Check />
          Save proposal
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
function EvidenceRoom({ p, update }: { p: Proposal; update: (p: Proposal) => void }) {
  const [editing, setEditing] = useState<Evidence | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const url = String(f.get("url"));
    if (!/^https?:\/\//i.test(url)) {
      setError("Use a complete http or https source URL.");
      return;
    }
    const item: Evidence = {
      id: editing?.id ?? crypto.randomUUID(),
      title: String(f.get("title")),
      side: f.get("side") === "Supporting" ? "Supporting" : "Contradicting",
      url,
      category: String(f.get("category")),
      relevance: String(f.get("relevance")),
      date: String(f.get("date")),
    };
    update({
      ...p,
      evidence: editing
        ? p.evidence.map((x) => (x.id === editing.id ? item : x))
        : [...p.evidence, item],
    });
    setAdding(false);
    setEditing(null);
    setError("");
  };
  return (
    <>
      <EvidenceChecklist p={p} />
      <div className="section-head mt-7">
        <h2>{p.evidence.length} pieces of evidence</h2>
        <Button
          disabled={p.status === "Completed"}
          onClick={() => {
            setEditing(null);
            setAdding(true);
          }}
        >
          <Plus />
          Add evidence
        </Button>
      </div>
      {p.status === "Completed" && (
        <p className="subtitle mb-4">Evidence is preserved with this completed decision.</p>
      )}
      {adding && (
        <form className="editor mb-8" onSubmit={submit} key={editing?.id ?? "new"}>
          <h2 className="mb-5">{editing ? "Edit evidence" : "Add evidence"}</h2>
          <label className="field">
            Evidence title
            <input required name="title" defaultValue={editing?.title} />
          </label>
          <div className="form-grid">
            <label className="field">
              Position
              <select name="side" defaultValue={editing?.side ?? "Supporting"}>
                <option>Supporting</option>
                <option>Contradicting</option>
              </select>
            </label>
            <label className="field">
              Source category
              <select name="category" defaultValue={editing?.category ?? "Company filing"}>
                {[
                  "Company filing",
                  "Independent research",
                  "Industry report",
                  "Fund prospectus",
                  "News article",
                  "Social media",
                  "Other",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="field">
            Source URL
            <input
              name="url"
              type="url"
              required
              defaultValue={editing?.url}
              placeholder="https://…"
            />
          </label>
          <label className="field">
            Publication date
            <input
              name="date"
              type="date"
              required
              max={new Date().toISOString().slice(0, 10)}
              defaultValue={editing?.date}
            />
          </label>
          <label className="field">
            Why is this relevant?
            <textarea required name="relevance" defaultValue={editing?.relevance} />
          </label>
          {error && (
            <p role="alert" className="text-destructive mb-3">
              {error}
            </p>
          )}
          <div className="flex gap-3">
            <Button type="submit">Save evidence</Button>
            <Button type="button" variant="outline" onClick={() => setAdding(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
      <div className="detail-columns">
        {(["Supporting", "Contradicting"] as const).map((side) => (
          <section key={side}>
            <h3 className="text-sm font-semibold mb-5 flex items-center gap-2">
              {side === "Supporting" ? <TrendingUp size={16} /> : <ShieldCheck size={16} />} {side}{" "}
              evidence
            </h3>
            {p.evidence
              .filter((x) => x.side === side)
              .map((x) => (
                <article className="evidence-item" key={x.id}>
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-medium">{x.title}</h3>
                    {p.status !== "Completed" && (
                      <div className="flex">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Edit ${x.title}`}
                          onClick={() => {
                            setEditing(x);
                            setAdding(true);
                          }}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${x.title}`}
                          onClick={() => {
                            if (window.confirm("Delete this evidence?"))
                              update({ ...p, evidence: p.evidence.filter((e) => e.id !== x.id) });
                          }}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    )}
                  </div>
                  <span className="asset-meta">
                    {x.category} · {x.date ?? "Publication date missing"}
                  </span>
                  <p>{x.relevance}</p>
                  {/^https?:\/\//i.test(x.url) && (
                    <a
                      href={x.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex gap-1 items-center"
                    >
                      View source <ExternalLink size={12} />
                    </a>
                  )}
                </article>
              ))}
            {!p.evidence.some((x) => x.side === side) && (
              <Empty text={`No ${side.toLowerCase()} evidence yet.`} />
            )}
          </section>
        ))}
      </div>
    </>
  );
}

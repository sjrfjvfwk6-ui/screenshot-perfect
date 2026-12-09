# VERDICT

**Invest with evidence. Not emotion.**

## Challenge F3: Investing because TikTok said so
Young investors often act on hype, peer pressure and fear of missing out instead of structured evidence. VERDICT helps university investment clubs, finance students and young investors document a testable hypothesis, challenge assumptions, compare risk, independently vote and preserve their reasoning.

## Working features
- Editorial dashboard: active proposals, evidence readiness, pending and completed decisions.
- Create, edit, search and delete investment proposals.
- Evidence Room: supporting/contradicting arguments, source URLs, types, publication dates and relevance.
- Transparent evidence score: five equally weighted checkpoints (20% each). A completeness heuristic, not verification or investment quality.
- Risk mode: editable amount, three percentage returns and probabilities; 100% probability validation; expected return/profit/final value, assumed worst-case loss and probability of negative returns; outcome chart.
- Uncertainty mode: editable alternatives and three-condition payoff matrix, maximax/maximin/minimax regret, tied winners and regret matrix. No probabilities required.
- Personalised bias reflection: confidence, origin, independent support, disconfirming evidence, urgency, price motivation and designated challenger.
- Configurable 2–20-person shared-device committee; independent sealed ballots with confidence, explanation and principal risk. Results are hidden until every member has voted.
- Final verdict: counts/percentages, group outcome, assumptions, evidence, bias signals, minority reasoning and unresolved risks. Download JSON or print; finalise with written reasoning and reassessment date.
- Decision journal with editable later hypothesis outcomes; browser-local persistence and workspace backup export (locked during incomplete voting).

## Management theory in the actual workflow
- **Expected value under risk:** Σ(return × probability / 100), displayed beside live calculations.
- **Decisions under uncertainty:** maximax emphasises upside, maximin protects the worst case, minimax regret limits opportunity loss. Explanations appear beside calculated choices.
- **Behavioural decision-making:** overconfidence heuristic (>20 points above evidence completeness), herding, confirmation bias and FOMO signals include explanations and practical research suggestions.
- **Groupthink safeguards:** designated challenger, change-of-mind condition, written independent reasoning and sealed ballot interface.
- **Evidence-based management and organisational learning:** mandatory evidence checklist, documented verdicts and later hypothesis reassessment.

## Demonstration walkthrough
Four labelled fictional proposals and a three-person demonstration committee are included. Select VOO in Voting Room to finish a partially completed committee, or create a new proposal. MSFT demonstrates a completed journal report. All source links are examples and have not been independently verified.

## Decision rules
Voting requires a non-empty hypothesis/objective, at least one supporting and contradicting argument, complete attribution for every source, saved valid scenario analysis and saved bias answers including a change-of-mind condition and challenger. Results unlock only when all required committee members submit. Approval/rejection needs **more than half** of ballots; ties or no absolute majority defer for further research. The outcome is the committee’s decision, **not an investment recommendation**.

## Setup
```sh
bun install
bun run dev
bun run test
```
React 19, TypeScript, TanStack Start, Tailwind v4 and shadcn controls. No backend or API keys required. Each section has a direct route and unique page/social metadata. Local dev uses the configured Vite server.

## Hosting and submission
Lovable public publishing is the supported simple hosting solution; TanStack Start routing needs no custom redirects. This template is not a drop-in GitHub Pages static build. Connect GitHub through Lovable’s integration and make the submission repository public in GitHub. Repository connection/public visibility and repository URL verification remain with the owner. See SUBMISSION.md for verified deployment and final commit instructions/status.

## Tests and actual process
Domain/routing tests: `src/features/verdict/model.test.ts`, `src/test/app-routing.test.tsx`. Browser QA script: `qa/full_workflow.py` (requires Python Playwright, running app at localhost:8080). `BUILD_LOG.md` records performed tests, discovered issues and corrections. `USER_TESTING_QUESTIONNAIRE.md` is ready for two classmates; no feedback has been collected or fabricated.

## Limitations
- Local browser storage only; no cloud sync, accounts, encryption, authenticated members or genuine multi-device collaboration. Interface-hidden ballots remain inspectable in browser storage; do not use for confidential voting. No concurrent-tab coordination.
- Clearing browser data loses the workspace. Export JSON for backup; import/restore is not implemented. Private browsing/storage restrictions may prevent saving; an error is shown.
- Fictional data, no live prices, paid APIs, transactions or investment advice. Source links are not verified.
- Scenario results depend entirely on user assumptions and exclude fees, tax, inflation and interactions between investments. Actual losses may reach all invested capital. Bias signals and evidence completeness are heuristics, not diagnoses or quality ratings. Hypothesis testability is assessed by users, not automatically understood.
- Printing uses the browser print dialog; no server-generated PDF. Browser verification covers Chromium desktop/mobile sizes, not every device or assistive technology. Human classmate testing remains outstanding.

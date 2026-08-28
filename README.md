# ONEPATH

> A calmer, adaptive path forward — shaped together by a person and their agent.

**Live app:** https://onepath-webmcp.loyal-peony-5543.chatgpt.site

ONEPATH is a small WebMCP-native experience for moments when a goal feels too large. A person shares a goal, their agent can inspect the visible path and suggest a practical next step, and the person stays in control of every meaningful change.

The job-loss path shown in the demo is only a scenario. ONEPATH's state model and tools are generic: they work with a goal, a visible path, a current step, a friction signal, a proposal, and reversible progress.

## Why WebMCP fits

Traditional agents have to infer a web app's state from the screen and guess at controls. ONEPATH exposes the state and the small set of allowed actions directly:

- The agent can read the current goal, path, progress, friction signal, pending proposal, and undo availability.
- The agent can **stage** an initial path or a smaller next step when the person says a step feels too large.
- The agent cannot accept a proposal. Acceptance is a visible person-only decision in the app.
- Progress and reversible changes stay visible to both the person and agent.

That makes the human-agent collaboration explicit instead of turning the interface into a prompt box.

## The hero flow

1. The person shares a goal.
2. The agent reads the live state and calls `propose_initial_path`.
3. The person explicitly chooses **Accept change** or **Keep current**.
4. When a current step feels overwhelming, the person clicks **This feels like too much**.
5. The agent reads that friction signal and calls `propose_step_adaptation` for the exact current step.
6. The app makes the change legible:

   `Complete your CV → What was your last job?`

7. The person explicitly accepts or declines that proposal.
8. Completing a micro-step shows progress while **Undo last change** remains available.

## WebMCP tools

ONEPATH registers exactly five tools with `document.modelContext.registerTool`:

| Tool | Purpose | Guardrail |
| --- | --- | --- |
| `get_current_state` | Read goal, path, progress, current step, friction, proposal, and undo state. | Read-only. |
| `propose_initial_path` | Stage a short initial path for the visible goal. | Does not apply the proposal. |
| `propose_step_adaptation` | Stage smaller replacement steps after a matching friction signal. | Requires the live current-step ID and a matching `too_much` signal. |
| `mark_step_complete` | Mark a visible current step complete after the person supplied an answer or said it is done. | Reversible through Undo. |
| `rollback_last_change` | Restore the previous accepted state. | Only works when history exists. |

There is deliberately **no** `accept_proposal` tool. The agent cannot silently replace a person's path.

## Run locally

### Requirements

- Node.js `22.13.0` or newer
- npm

### Install and run

```bash
npm ci
npm run dev
```

Open the printed local URL. To test WebMCP discovery, use ChatGPT's in-app browser or a WebMCP-enabled Chrome build. In a browser without WebMCP, ONEPATH keeps a small preview fallback so the interface remains explorable.

### Quality checks

```bash
npm test
npm run lint
npm run build
```

The test suite covers the state transitions that matter to the collaboration contract: proposal staging, person-only acceptance, friction-driven adaptation, visible progress, and rollback. The WebMCP contract test verifies that exactly five tools register and that no self-approval tool exists.

## Verify the public demo

1. Open the [live app](https://onepath-webmcp.loyal-peony-5543.chatgpt.site) in ChatGPT's in-app browser.
2. Start with the sample goal: `I lost my job and don't know where to start`.
3. Ask the agent to inspect the page and suggest an initial path.
4. Confirm that the agent stages — rather than applies — the path.
5. Click **Accept change** yourself.
6. On **Complete your CV**, click **This feels like too much**.
7. Ask the agent to inspect the new state and suggest a smaller next step.
8. Confirm the UI shows `Complete your CV → What was your last job?`, then click **Accept change** yourself.
9. Complete the first micro-step and confirm that progress and **Undo last change** are both visible.

## Project structure

```text
app/page.tsx          Person-facing interface and UI flow
app/globals.css       Responsive visual system
lib/onepath-state.ts  Domain state, history, proposals, and reducer
lib/webmcp.ts         The five WebMCP tool registrations and guardrails
lib/*.test.ts         State-model and WebMCP contract tests
types/webmcp.d.ts     WebMCP type declarations
DEMO_SCRIPT.md        Under-three-minute competition demo plan
DEVPOST_SUBMISSION.md Prepared Devpost title, copy, technical explanation, and link fields
SUBMISSION_CHECKLIST.md  Public-release and Devpost checklist
```

## Privacy and current limits

- This MVP has no backend database or voice feature.
- Current progress is persisted locally in the browser for the demo.
- The production site is public for challenge judging; do not enter sensitive personal, employment, or financial information into this demonstration.

## License

This project is licensed under the [MIT License](LICENSE).

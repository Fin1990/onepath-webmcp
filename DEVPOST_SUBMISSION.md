# ONEPATH — Devpost submission copy

## Project title

ONEPATH

## Tagline

A calmer, adaptive path forward — shaped together by a person and their agent.

## Short description

ONEPATH is a WebMCP-native experience for moments when a goal feels too large. An agent can read the person's live path, suggest a practical next step, and respond when a step feels overwhelming, while every meaningful change still requires a visible human decision.

## Inspiration

Large goals often fail at the moment they become emotionally or cognitively overwhelming. Conventional agent experiences tend to offer more advice or take more control. ONEPATH explores a different collaboration model: the agent makes the next step smaller and clearer, but the person remains visibly responsible for accepting the path.

## What it does

A person begins with a goal such as “I lost my job and don't know where to start.” ONEPATH exposes the live goal and path through WebMCP. The agent proposes a short initial path, but cannot apply it. The person accepts or keeps the current state in the interface.

If **Complete your CV** feels too large, the person clicks **This feels like too much**. That direct UI action becomes a structured friction signal. The agent reads the updated state and proposes a smaller replacement:

`Complete your CV → What was your last job?`

The person must accept that proposal in the UI. Completing the first micro-step then shows `1 of 5`, `20% complete`, and a visible **Undo last change** control.

## Why WebMCP is essential

Without WebMCP, an agent would have to infer the goal, path, current step, progress, friction signal, and undo state from pixels and then guess which controls are safe. ONEPATH exposes those concepts directly as a small, bounded tool contract.

The result is not merely faster automation. WebMCP lets the agent and person share the same structured state while preserving a deliberate authority boundary: the agent may inspect, propose, complete a user-supplied micro-step, or undo when asked, but it cannot silently accept a path proposal.

## How it was built

ONEPATH is a React application deployed as a public site. It registers exactly five tools with `document.modelContext.registerTool`:

1. `get_current_state` — reads the current goal, path, active step, progress, friction signal, pending proposal, and undo availability.
2. `propose_initial_path` — stages a short initial path without applying it.
3. `propose_step_adaptation` — stages smaller replacement steps only after a matching `too_much` signal for the live current-step ID.
4. `mark_step_complete` — records a completed visible step and keeps the change reversible.
5. `rollback_last_change` — restores the previous accepted state when history exists.

There is intentionally no `accept_proposal` tool. Both proposal acceptances are person-only UI actions. State transitions, proposal guardrails, reversible progress, and the exact five-tool contract are covered by automated tests.

## Human experience

ONEPATH makes agent behavior legible. Proposals appear as proposals, including their reason, before/after comparison, and **Accept change** / **Keep current** controls. The activity panel distinguishes person actions from agent suggestions. Progress and Undo remain visible after completion, so adaptation never feels like an invisible takeover.

## What became possible

The person can communicate friction with one direct interface action instead of writing another prompt. The agent can respond to the exact live step rather than offering generic advice. Together they can reshape the path in place while keeping every important decision explicit, inspectable, and reversible.

## Current scope

This challenge MVP deliberately has no backend database, login requirement, voice feature, or automatic proposal acceptance. Demo state is stored locally in the browser. The job-loss path is a scenario; the underlying state model is generic.

## Public-production verification

The full natural-language flow passed on the judge-accessible public site using live Site Tools. The agent discovered the five-tool contract, read production state, staged both proposals, respected both person-only acceptance decisions, responded to the real `too_much` signal, and produced `Complete your CV → What was your last job?`. After one safe synthetic micro-step, both structured state and the visible UI showed `1 of 5`, `20% complete`, and **Undo last change**.

## Links

- Live app: https://onepath-webmcp.loyal-peony-5543.chatgpt.site
- Public source repository: **TBD**
- Public YouTube demo: **TBD**

## Demo proof checklist

- Public URL and `5 site tools ready` are visible.
- A live agent reads state and stages the initial proposal.
- The first **Accept change** is performed by the person in the UI.
- **This feels like too much** is clicked directly in the UI.
- A live agent reads the friction signal and stages `Complete your CV → What was your last job?`.
- The second **Accept change** is performed by the person in the UI.
- The final frame shows `1 of 5`, `20% complete`, activity history, and **Undo last change**.
- The preview fallback is not used as WebMCP evidence.

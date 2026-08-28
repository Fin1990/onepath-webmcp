# ONEPATH — competition demo script

**Target duration:** 90–120 seconds. Keep the finished public video below the challenge limit of three minutes.

**One visual promise:** A real WebMCP call turns `Complete your CV` into `What was your last job?`, but the person still has to accept the change.

## Production rehearsal status

- The complete natural-language WebMCP flow passed on the judge-accessible public site on 2026-08-28.
- The live session discovered all five Site Tools, used `get_current_state`, `propose_initial_path`, and `propose_step_adaptation`, and preserved both person-only acceptance decisions.
- The public UI showed `Complete your CV → What was your last job?`, followed by `1 of 5`, `20% complete`, and **Undo last change** after the safe synthetic answer “Event Coordinator.”
- The preview fallback was not used as WebMCP evidence.
- An earlier `webmcp_list_tools` failure was isolated to a different runtime session and did not require an app or tool-contract change.

Record the final video in the same class of ChatGPT desktop built-in browser/session with live Site Tools.

The four files in `screenshots/` are shot references for the opening, initial proposal, adaptive proposal, and final progress/Undo frame. They support edit planning but do not replace the live recording.

## 0:00–0:12 — The problem

**Show:** ONEPATH opening screen.

**Say:**

> When a goal feels too large, an agent should not take over. It should help make the next step clear — while the person stays in control.

## 0:12–0:28 — Goal and agent-readable state

**Show:** The sample goal: “I lost my job and don't know where to start.” Then the `5 site tools ready` status.

**Say:**

> ONEPATH exposes the path and the person's signals as structured WebMCP tools. The agent reads the actual state instead of guessing from the interface.

## 0:28–0:45 — Initial proposal, not automatic action

**Show:** An agent-created initial-path proposal, including the reason and the two buttons.

**Say:**

> The agent can propose a path, but it cannot accept one. The person sees the suggestion and decides: accept the change or keep the current state.

**Action:** Click **Accept change** as the person.

## 0:45–1:08 — Hero proof: adapt the interface

**Show:** `Complete your CV` as the current step. Click **This feels like too much**. Show the agent reading state and calling the adaptation tool, then the proposal panel.

**Say:**

> Here, “Complete your CV” is still too much. One direct interface action becomes a live friction signal. The agent reads that signal and proposes a smaller next step for this exact part of the path.

**Hold the frame on:**

`Complete your CV → What was your last job?`

## 1:08–1:22 — Human control again

**Show:** “This is only a proposal. Your agent cannot accept it for you.”

**Say:**

> The adaptive suggestion is visible and reversible, but the agent still cannot apply it. The person accepts it explicitly.

**Action:** Click **Accept change** as the person.

## 1:22–1:42 — Visible progress and Undo

**Show:** Answer and complete the micro-step. Hold the final frame with `1 of 5`, `20% complete`, the activity history, and **Undo last change**.

**Say:**

> ONEPATH ends with progress you can see — and Undo still there. The agent helps the path adapt; the person stays in charge of every important change.

## Recording checklist

- Use the public production URL in a ChatGPT desktop built-in browser with Site Tools, not localhost.
- Show that WebMCP tools are available before the first agent action.
- Show at least one clearly legible live WebMCP tool call; do not use the preview fallback.
- Do not cut around either **Accept change** interaction.
- Keep the hero Before → Proposed comparison on-screen long enough to read.
- Hold the final `1 of 5`, `20% complete`, and **Undo last change** frame for at least three seconds.
- Record clean audio. Do not use third-party music or unlicensed visual assets.
- Export and publish the finished video publicly on YouTube before submitting to Devpost.

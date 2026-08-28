# ONEPATH — WebMCP Challenge submission checklist

This checklist reflects the public WebMCP Challenge rules and is for the final release pass only.

**Submission deadline:** September 3, 2026 at 1:00 p.m. PDT.

## Verification boundary — 2026-08-28

- **Previously verified:** A full natural-language WebMCP rehearsal passed before public access was enabled: live tool discovery, `get_current_state`, `propose_initial_path`, both person-only **Accept change** decisions, the direct **This feels like too much** action, `propose_step_adaptation`, `Complete your CV → What was your last job?`, one completed synthetic micro-step, `1 of 5`, `20% complete`, and **Undo last change**.
- **Currently observed in public production:** The public URL loads without an owner login, the application reports `5 site tools ready`, and the expected persisted path/progress UI remains available.
- **Environment blocker:** The current Codex runtime does not support the browser command `webmcp_list_tools`. This prevents a fresh public WebMCP smoke in this session, but it is an environment/session capability blocker rather than evidence of an ONEPATH defect.
- **Required follow-up:** Run the public smoke separately in a ChatGPT desktop built-in browser/session that exposes Site Tools and supports live WebMCP discovery.
- **Non-substitution rule:** Do not reset the current production state and do not use ONEPATH's preview fallback as evidence for the live WebMCP smoke.

## Working project

- [x] WebMCP-powered app built for human-agent collaboration.
- [x] Live production URL exists.
- [x] All five WebMCP tools were discovered and the complete natural-language flow was exercised before public access was enabled.
- [x] Initial-path proposal requires a visible person acceptance.
- [x] Friction-driven adaptation produces `Complete your CV → What was your last job?`.
- [x] Demo end state shows visible progress and Undo.
- [ ] Run one fresh public/no-login WebMCP smoke in a ChatGPT desktop Site Tools session. Blocked only by the current runtime's missing `webmcp_list_tools` capability.

## Public code repository

- [x] Source, assets, installation steps, test commands, tool contract, and public-demo instructions are documented in `README.md`.
- [x] MIT `LICENSE` file is present at repository root.
- [x] Git history begins during the challenge submission period and documents the WebMCP build.
- [x] Local pre-publish review found no secrets, private credentials, or unrelated tracked files.
- [ ] Create and push a public GitHub, GitLab, or Bitbucket repository.
- [ ] Confirm the license is visible/detected in the repository's About section.
- [ ] Confirm the public host contains only the reviewed commit and expected tracked files.

## Devpost submission materials

- [x] Working public URL loads without an owner login.
- [x] Project description is prepared in `DEVPOST_SUBMISSION.md` and explains:
  - why ONEPATH is a strong WebMCP fit;
  - how the interface improves the human experience;
  - what a person and agent can do together that was difficult before;
  - how `document.modelContext.registerTool` is used.
- [ ] Public repository URL.
- [ ] Public YouTube demo video, under three minutes, with clear audio.
- [ ] Video demonstrates the app functioning and explains WebMCP.
- [x] Submission copy and demo narration are in English.
- [ ] Confirm the live app remains free and unrestricted for judging through September 21, 2026 at 5:00 p.m. PDT.

## Final smoke-test script

Run this gate only in a ChatGPT desktop built-in browser/session that exposes Site Tools. A preview fallback pass does not count as WebMCP verification.

1. Open the public production URL in ChatGPT's in-app browser without an owner login.
2. Confirm all five tools are discoverable.
3. Enter the demo goal.
4. Have the agent call `get_current_state` then `propose_initial_path`.
5. Person clicks **Accept change**.
6. Person clicks **This feels like too much** on **Complete your CV**.
7. Have the agent call `get_current_state` then `propose_step_adaptation`.
8. Confirm `Complete your CV → What was your last job?` is visible.
9. Person clicks **Accept change**.
10. Complete the micro-step; confirm `1 of 5`, `20% complete`, and **Undo last change**.

## Sources

- OpenAI challenge page: https://openai.com/webmcp-challenge/
- Official Devpost rules: https://webmcp.devpost.com/rules

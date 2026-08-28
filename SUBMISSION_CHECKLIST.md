# ONEPATH — WebMCP Challenge submission checklist

This checklist reflects the public WebMCP Challenge rules and is for the final release pass only.

**Submission deadline:** September 3, 2026 at 1:00 p.m. PDT.

## Public-production verification — passed 2026-08-28

- **Judge-accessible production:** The public URL loaded without an owner login and reported `5 site tools ready`.
- **Live Site Tools:** The agent discovered exactly five tools, called `get_current_state`, staged the initial path with `propose_initial_path`, read the real `too_much` friction signal, and independently staged the smaller path with `propose_step_adaptation`.
- **Human authority:** The person explicitly accepted both proposals in the UI; the agent never accepted a proposal.
- **Hero transformation:** The public UI showed `Complete your CV → What was your last job?`.
- **Final evidence:** One safe synthetic micro-step was completed with “Event Coordinator.” Structured state and the visible UI both showed `1 of 5`, `20% complete`, and an enabled **Undo last change** control.
- **Verification integrity:** The live WebMCP tools—not the preview fallback—produced the rehearsal evidence.
- **Historical environment note:** An earlier Codex runtime lacked `webmcp_list_tools`; a later Site Tools-capable session completed the public rehearsal, confirming that the earlier blocker was session-specific rather than an ONEPATH defect.

## Working project

- [x] WebMCP-powered app built for human-agent collaboration.
- [x] Live production URL exists.
- [x] All five WebMCP tools were discovered and the complete natural-language flow was exercised before public access was enabled.
- [x] Initial-path proposal requires a visible person acceptance.
- [x] Friction-driven adaptation produces `Complete your CV → What was your last job?`.
- [x] Demo end state shows visible progress and Undo.
- [x] Fresh public/no-login natural-language WebMCP smoke passed in a ChatGPT desktop Site Tools session.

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

This gate passed on public production using a ChatGPT desktop built-in browser/session with live Site Tools. A preview fallback pass does not count as WebMCP verification.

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

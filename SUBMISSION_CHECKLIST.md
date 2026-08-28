# ONEPATH — WebMCP Challenge submission checklist

This checklist reflects the public WebMCP Challenge rules and is for the final release pass only.

## Working project

- [x] WebMCP-powered app built for human-agent collaboration.
- [x] Live production URL exists.
- [x] WebMCP tools were discovered and exercised in ChatGPT's in-app browser.
- [x] Initial-path proposal requires a visible person acceptance.
- [x] Friction-driven adaptation produces `Complete your CV → What was your last job?`.
- [x] Demo end state shows visible progress and Undo.
- [ ] Run one fresh public/no-login production smoke test after access is changed.

## Public code repository

- [x] Source, assets, installation steps, test commands, tool contract, and public-demo instructions are documented in `README.md`.
- [x] MIT `LICENSE` file is present at repository root.
- [ ] Create and push a public GitHub, GitLab, or Bitbucket repository.
- [ ] Confirm the license is visible/detected in the repository's About section.
- [ ] Confirm no secrets, private credentials, or unrelated files are present.

## Devpost submission materials

- [ ] Working public URL with no judge login requirement.
- [ ] Project description explains:
  - why ONEPATH is a strong WebMCP fit;
  - how the interface improves the human experience;
  - what a person and agent can do together that was difficult before;
  - how `document.modelContext.registerTool` is used.
- [ ] Public repository URL.
- [ ] Public YouTube demo video, under three minutes, with clear audio.
- [ ] Video demonstrates the app functioning and explains WebMCP.

## Final smoke-test script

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

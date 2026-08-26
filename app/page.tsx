"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createSampleAdaptationProposal,
  createSampleInitialProposal,
  getPublicState,
  initialOnePathState,
  onePathReducer,
  type OnePathAction,
  type OnePathState,
  type PathStep,
} from "@/lib/onepath-state";
import { registerOnePathTools } from "@/lib/webmcp";

const STORAGE_KEY = "onepath-state-v1";
const SAMPLE_GOAL = "I lost my job and don’t know where to start.";

type ToolStatus =
  | { state: "checking"; count: 0 }
  | { state: "registered"; count: number }
  | { state: "unavailable"; count: 0 }
  | { state: "error"; count: 0; message: string };

function isSavedState(value: unknown): value is OnePathState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<OnePathState>;
  return (
    typeof candidate.version === "number" &&
    typeof candidate.goal === "string" &&
    Array.isArray(candidate.steps) &&
    Array.isArray(candidate.history) &&
    Array.isArray(candidate.activity)
  );
}

export default function Home() {
  const [state, setState] = useState<OnePathState>(initialOnePathState);
  const stateRef = useRef(state);
  const [goalDraft, setGoalDraft] = useState("");
  const [answerDraft, setAnswerDraft] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [toolStatus, setToolStatus] = useState<ToolStatus>({
    state: "checking",
    count: 0,
  });

  const applyAction = useCallback((action: OnePathAction) => {
    const next = onePathReducer(stateRef.current, action);
    stateRef.current = next;
    setState(next);
    return next;
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed: unknown = JSON.parse(saved);
          if (isSavedState(parsed)) {
            stateRef.current = parsed;
            setState(parsed);
          }
        }
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      } finally {
        setHydrated(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [hydrated, state]);

  useEffect(() => {
    if (!hydrated) return;
    return registerOnePathTools({
      getState: () => stateRef.current,
      applyAction,
      onStatus: setToolStatus,
    });
  }, [applyAction, hydrated]);

  const currentStep = useMemo(
    () => state.steps.find((step) => step.status === "current") ?? null,
    [state.steps],
  );
  const completedCount = state.steps.filter((step) => step.status === "completed").length;

  function submitGoal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    applyAction({ type: "SET_GOAL", goal: goalDraft });
  }

  function previewInitialPath() {
    applyAction({
      type: "STAGE_PROPOSAL",
      proposal: createSampleInitialProposal("preview"),
    });
  }

  function previewAdaptation() {
    if (!currentStep || !state.friction) return;
    applyAction({
      type: "STAGE_PROPOSAL",
      proposal: createSampleAdaptationProposal(currentStep.id, "preview"),
    });
  }

  function completeCurrentStep(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentStep || !answerDraft.trim()) return;
    applyAction({
      type: "COMPLETE_STEP",
      stepId: currentStep.id,
      response: answerDraft,
      actor: "you",
    });
    setAnswerDraft("");
  }

  function resetExperience() {
    applyAction({ type: "RESET" });
    setGoalDraft("");
    setAnswerDraft("");
  }

  if (!hydrated) {
    return (
      <main className="loading-shell" aria-live="polite">
        <div className="brand-mark" aria-hidden="true"><span /></div>
        <p>Opening your path…</p>
      </main>
    );
  }

  return (
    <main className={`app-shell phase-${state.phase}`}>
      <Header
        phase={state.phase}
        toolStatus={toolStatus}
        onReset={resetExperience}
      />

      {state.phase === "onboarding" ? (
        <Onboarding
          goalDraft={goalDraft}
          setGoalDraft={setGoalDraft}
          onSubmit={submitGoal}
        />
      ) : null}

      {state.phase === "goal_ready" ? (
        <GoalReady
          goal={state.goal}
          toolStatus={toolStatus}
          hasProposal={Boolean(state.proposal)}
          onPreview={previewInitialPath}
        />
      ) : null}

      {state.phase === "path" ? (
        <PathWorkspace
          state={state}
          toolStatus={toolStatus}
          currentStep={currentStep}
          completedCount={completedCount}
          answerDraft={answerDraft}
          setAnswerDraft={setAnswerDraft}
          onComplete={completeCurrentStep}
          onTooMuch={(stepId) => applyAction({ type: "REPORT_TOO_MUCH", stepId })}
          onPreviewAdaptation={previewAdaptation}
          onRollback={() => applyAction({ type: "ROLLBACK" })}
        />
      ) : null}

      {state.proposal ? (
        <ProposalPanel
          state={state}
          onAccept={() => applyAction({ type: "ACCEPT_PROPOSAL" })}
          onKeep={() => applyAction({ type: "KEEP_CURRENT" })}
        />
      ) : null}

      <div className="live-region" aria-live="polite" aria-atomic="true">
        State version {getPublicState(state).stateVersion}
      </div>
    </main>
  );
}

function Header({
  phase,
  toolStatus,
  onReset,
}: {
  phase: OnePathState["phase"];
  toolStatus: ToolStatus;
  onReset: () => void;
}) {
  const toolLabel =
    toolStatus.state === "registered"
      ? `${toolStatus.count} site tools ready`
      : toolStatus.state === "checking"
        ? "Checking site tools"
        : toolStatus.state === "error"
          ? "Site tools need attention"
          : "Preview mode";

  return (
    <nav className="topbar app-topbar" aria-label="Primary navigation">
      <button className="brand brand-button" type="button" onClick={onReset}>
        <span className="brand-mark" aria-hidden="true"><span /></span>
        <span>ONEPATH</span>
      </button>
      <div className="topbar-actions">
        <span className={`tool-pill tool-${toolStatus.state}`} title={toolStatus.state === "error" ? toolStatus.message : undefined}>
          <span className="status-dot" aria-hidden="true" />
          {toolLabel}
        </span>
        {phase !== "onboarding" ? (
          <button className="quiet-button" type="button" onClick={onReset}>
            Start over
          </button>
        ) : null}
      </div>
    </nav>
  );
}

function Onboarding({
  goalDraft,
  setGoalDraft,
  onSubmit,
}: {
  goalDraft: string;
  setGoalDraft: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <p className="eyebrow">A calmer way forward</p>
        <h1>What do you need<br />to get done?</h1>
        <p className="lede">
          Tell ONEPATH what matters. Your agent turns the page into one clear,
          adaptable path—while every important decision stays yours.
        </p>
        <form className="goal-form" onSubmit={onSubmit}>
          <label className="sr-only" htmlFor="goal">What do you need to get done?</label>
          <input
            id="goal"
            value={goalDraft}
            onChange={(event) => setGoalDraft(event.target.value)}
            placeholder="Describe it in one sentence…"
            autoComplete="off"
          />
          <button type="submit" disabled={!goalDraft.trim()}>
            Continue <span aria-hidden="true">→</span>
          </button>
        </form>
        <div className="prompt-row" aria-label="Example goals">
          <span>Or start here</span>
          <button type="button" onClick={() => setGoalDraft(SAMPLE_GOAL)}>
            I lost my job and don’t know where to start
          </button>
        </div>
      </div>
      <PathPreview />
    </section>
  );
}

function PathPreview() {
  const previewSteps = [
    ["Get grounded today", "done"],
    ["Capture your recent work", "current"],
    ["Build a focused CV", "next"],
    ["Start a small application rhythm", "later"],
  ] as const;

  return (
    <aside className="path-preview" aria-label="Example adaptive path">
      <div className="path-header">
        <div><p>Your path</p><h2>Start over, one step at a time</h2></div>
        <span className="progress-badge">1 of 4</span>
      </div>
      <ol className="step-list">
        {previewSteps.map(([label, stepState], index) => (
          <li className={`step step-${stepState}`} key={label}>
            <span className="step-marker" aria-hidden="true">
              {stepState === "done" ? "✓" : index + 1}
            </span>
            <div>
              <span className="step-state">
                {stepState === "done" ? "Completed" : stepState === "current" ? "Right now" : stepState === "next" ? "Next" : "Later"}
              </span>
              <p>{label}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="agent-note">
        <span className="agent-spark" aria-hidden="true">✦</span>
        <div>
          <strong>Your path can change with you.</strong>
          <p>Your agent can make a step smaller, but you approve the change.</p>
        </div>
      </div>
    </aside>
  );
}

function GoalReady({
  goal,
  toolStatus,
  hasProposal,
  onPreview,
}: {
  goal: string;
  toolStatus: ToolStatus;
  hasProposal: boolean;
  onPreview: () => void;
}) {
  return (
    <section className="goal-ready-view">
      <div className="goal-orbit" aria-hidden="true"><span>1</span><span>2</span><span>3</span></div>
      <p className="eyebrow">Goal understood</p>
      <h1>Let’s find your first clear step.</h1>
      <blockquote>“{goal}”</blockquote>
      <div className="handoff-card">
        <span className="agent-spark" aria-hidden="true">✦</span>
        <div>
          <strong>{toolStatus.state === "registered" ? "Your agent can read this goal now." : "Your goal is ready."}</strong>
          <p>
            ONEPATH will show the path here as a proposal. Nothing changes until you accept it.
          </p>
        </div>
        {!hasProposal && (toolStatus.state === "unavailable" || toolStatus.state === "error") ? (
          <button type="button" className="secondary-button" onClick={onPreview}>
            Preview sample path
          </button>
        ) : null}
      </div>
      {toolStatus.state === "unavailable" || toolStatus.state === "error" ? (
        <p className="preview-note">Preview mode lets you explore the same path safely when site tools are unavailable.</p>
      ) : null}
    </section>
  );
}

function PathWorkspace({
  state,
  toolStatus,
  currentStep,
  completedCount,
  answerDraft,
  setAnswerDraft,
  onComplete,
  onTooMuch,
  onPreviewAdaptation,
  onRollback,
}: {
  state: OnePathState;
  toolStatus: ToolStatus;
  currentStep: PathStep | null;
  completedCount: number;
  answerDraft: string;
  setAnswerDraft: (value: string) => void;
  onComplete: (event: React.FormEvent<HTMLFormElement>) => void;
  onTooMuch: (stepId: string) => void;
  onPreviewAdaptation: () => void;
  onRollback: () => void;
}) {
  const progress = state.steps.length ? Math.round((completedCount / state.steps.length) * 100) : 0;

  return (
    <section className="workspace">
      <header className="workspace-heading">
        <div>
          <p className="eyebrow">Your path</p>
          <h1>{state.pathTitle}</h1>
          <p className="goal-caption">For: {state.goal}</p>
        </div>
        <div className="progress-panel" aria-label={`${completedCount} of ${state.steps.length} steps complete`}>
          <span>{completedCount} of {state.steps.length}</span>
          <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
          <small>{progress}% complete</small>
        </div>
      </header>

      <div className="workspace-grid">
        <ol className="real-step-list" aria-label="Your path steps">
          {state.steps.map((step, index) => (
            <li className={`real-step is-${step.status}`} key={step.id}>
              <span className="real-step-marker" aria-hidden="true">
                {step.status === "completed" ? "✓" : index + 1}
              </span>
              <div>
                <span>{step.status === "completed" ? "Completed" : step.status === "current" ? "Right now" : "Later"}</span>
                <strong>{step.title}</strong>
                {step.response ? <small>“{step.response}”</small> : null}
              </div>
            </li>
          ))}
        </ol>

        <div className="focus-column">
          {currentStep ? (
            <article className="focus-card">
              <div className="focus-label"><span /> Right now</div>
              <h2>{currentStep.prompt ?? currentStep.title}</h2>
              {currentStep.detail ? <p>{currentStep.detail}</p> : null}

              {currentStep.kind === "micro" ? (
                <form className="answer-form" onSubmit={onComplete}>
                  <label htmlFor="step-answer">Your answer</label>
                  <div>
                    <input
                      id="step-answer"
                      value={answerDraft}
                      onChange={(event) => setAnswerDraft(event.target.value)}
                      placeholder="Event Operations Manager…"
                      autoComplete="off"
                    />
                    <button type="submit" disabled={!answerDraft.trim()}>Save & continue</button>
                  </div>
                </form>
              ) : (
                <div className="focus-actions">
                  <button className="too-much-button" type="button" onClick={() => onTooMuch(currentStep.id)} disabled={Boolean(state.friction)}>
                    <span aria-hidden="true">↘</span>
                    This feels like too much
                  </button>
                </div>
              )}
            </article>
          ) : (
            <article className="focus-card complete-card">
              <span className="complete-symbol" aria-hidden="true">✓</span>
              <h2>You moved the whole path forward.</h2>
              <p>The path can keep adapting when your next goal becomes clear.</p>
            </article>
          )}

          {state.friction && !state.proposal ? (
            <div className="friction-card" role="status">
              <span className="agent-spark" aria-hidden="true">✦</span>
              <div>
                <strong>Your agent can see that this feels too large.</strong>
                <p>It can now suggest a smaller step. You will still decide whether to use it.</p>
              </div>
              {toolStatus.state === "unavailable" || toolStatus.state === "error" ? (
                <button className="secondary-button" type="button" onClick={onPreviewAdaptation}>
                  Preview smaller step
                </button>
              ) : null}
            </div>
          ) : null}
        </div>

        <aside className="activity-panel">
          <div className="activity-heading">
            <div><p>Activity</p><h2>You stay in control</h2></div>
            <span className="live-dot">Live</span>
          </div>
          <ul>
            {state.activity.slice(0, 5).map((entry) => (
              <li key={entry.id}>
                <span className={`activity-icon actor-${entry.actor}`} aria-hidden="true">
                  {entry.actor === "agent" ? "✦" : entry.type === "rollback" ? "↶" : "✓"}
                </span>
                <div><strong>{entry.actor === "agent" ? "Agent" : entry.actor === "you" ? "You" : "ONEPATH"}</strong><p>{entry.label}</p></div>
              </li>
            ))}
          </ul>
          <button className="undo-button" type="button" onClick={onRollback} disabled={state.history.length === 0}>
            <span aria-hidden="true">↶</span> Undo last change
          </button>
        </aside>
      </div>
    </section>
  );
}

function ProposalPanel({
  state,
  onAccept,
  onKeep,
}: {
  state: OnePathState;
  onAccept: () => void;
  onKeep: () => void;
}) {
  const proposal = state.proposal;
  if (!proposal) return null;

  const isInitial = proposal.type === "initial_path";
  const proposedSteps = isInitial ? proposal.steps : proposal.replacementSteps;
  const target = !isInitial ? state.steps.find((step) => step.id === proposal.targetStepId) : null;

  return (
    <div className="proposal-backdrop" role="presentation">
      <section className="proposal-panel" role="dialog" aria-modal="true" aria-labelledby="proposal-title">
        <div className="proposal-kicker"><span className="agent-spark" aria-hidden="true">✦</span> AI suggests</div>
        <h2 id="proposal-title">{proposal.title}</h2>
        {target ? (
          <div className="before-after">
            <div><span>Before</span><strong>{target.title}</strong></div>
            <span aria-hidden="true">→</span>
            <div><span>Proposed</span><strong>{proposedSteps[0].prompt ?? proposedSteps[0].title}</strong></div>
          </div>
        ) : null}
        <div className="proposal-reason"><span>Reason</span><p>{proposal.reason}</p></div>
        <ol className="proposal-steps">
          {proposedSteps.map((step, index) => (
            <li key={step.id}><span>{index + 1}</span><div><strong>{step.title}</strong>{step.detail ? <p>{step.detail}</p> : null}</div></li>
          ))}
        </ol>
        <div className="human-control-note">
          <span aria-hidden="true">●</span>
          <p><strong>This is only a proposal.</strong> Your agent cannot accept it for you.</p>
        </div>
        <div className="proposal-actions">
          <button className="accept-button" type="button" onClick={onAccept}>Accept change <span aria-hidden="true">→</span></button>
          <button className="keep-button" type="button" onClick={onKeep}>Keep current</button>
        </div>
      </section>
    </div>
  );
}

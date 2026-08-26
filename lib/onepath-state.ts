export type StepStatus = "completed" | "current" | "upcoming";
export type StepKind = "standard" | "micro";

export type PathStep = {
  id: string;
  title: string;
  prompt?: string;
  detail?: string;
  status: StepStatus;
  kind: StepKind;
  response?: string;
};

export type FrictionSignal = {
  stepId: string;
  type: "too_much";
  note: string;
} | null;

export type InitialPathProposal = {
  id: string;
  type: "initial_path";
  title: string;
  reason: string;
  steps: PathStep[];
  createdBy: "agent" | "preview";
};

export type StepAdaptationProposal = {
  id: string;
  type: "step_adaptation";
  targetStepId: string;
  title: string;
  reason: string;
  replacementSteps: PathStep[];
  createdBy: "agent" | "preview";
};

export type Proposal = InitialPathProposal | StepAdaptationProposal;

export type ActivityEntry = {
  id: string;
  type:
    | "goal_set"
    | "proposal_received"
    | "proposal_accepted"
    | "proposal_kept"
    | "friction_shared"
    | "step_completed"
    | "rollback";
  label: string;
  actor: "you" | "agent" | "system";
};

type RestorableState = {
  phase: OnePathState["phase"];
  goal: string;
  pathTitle: string;
  steps: PathStep[];
  friction: FrictionSignal;
  proposal: Proposal | null;
};

export type OnePathState = {
  version: number;
  phase: "onboarding" | "goal_ready" | "path";
  goal: string;
  pathTitle: string;
  steps: PathStep[];
  friction: FrictionSignal;
  proposal: Proposal | null;
  history: RestorableState[];
  activity: ActivityEntry[];
};

export type OnePathAction =
  | { type: "SET_GOAL"; goal: string }
  | { type: "STAGE_PROPOSAL"; proposal: Proposal }
  | { type: "ACCEPT_PROPOSAL" }
  | { type: "KEEP_CURRENT" }
  | { type: "REPORT_TOO_MUCH"; stepId: string }
  | { type: "COMPLETE_STEP"; stepId: string; response?: string; actor?: "you" | "agent" }
  | { type: "ROLLBACK" }
  | { type: "RESET" }
  | { type: "HYDRATE"; state: OnePathState };

export const initialOnePathState: OnePathState = {
  version: 1,
  phase: "onboarding",
  goal: "",
  pathTitle: "",
  steps: [],
  friction: null,
  proposal: null,
  history: [],
  activity: [],
};

let fallbackSequence = 0;

export function createId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  fallbackSequence += 1;
  return `${prefix}-${Date.now()}-${fallbackSequence}`;
}

function snapshot(state: OnePathState): RestorableState {
  return {
    phase: state.phase,
    goal: state.goal,
    pathTitle: state.pathTitle,
    steps: state.steps,
    friction: state.friction,
    proposal: state.proposal,
  };
}

function activity(
  type: ActivityEntry["type"],
  label: string,
  actor: ActivityEntry["actor"],
): ActivityEntry {
  return { id: createId("activity"), type, label, actor };
}

function normalizeCurrentStep(steps: PathStep[]) {
  const firstIncomplete = steps.findIndex((step) => step.status !== "completed");

  return steps.map((step, index) => ({
    ...step,
    status:
      step.status === "completed"
        ? "completed"
        : index === firstIncomplete
          ? "current"
          : "upcoming",
  })) satisfies PathStep[];
}

function acceptInitialPath(state: OnePathState, proposal: InitialPathProposal) {
  return {
    ...state,
    version: state.version + 1,
    phase: "path" as const,
    pathTitle: proposal.title,
    steps: normalizeCurrentStep(proposal.steps),
    friction: null,
    proposal: null,
    history: [...state.history, snapshot(state)].slice(-12),
    activity: [
      activity("proposal_accepted", "You accepted the suggested path.", "you"),
      ...state.activity,
    ].slice(0, 12),
  };
}

function acceptAdaptation(state: OnePathState, proposal: StepAdaptationProposal) {
  const targetIndex = state.steps.findIndex((step) => step.id === proposal.targetStepId);
  if (targetIndex < 0) return state;

  const replacementSteps = proposal.replacementSteps.map((step) => ({
    ...step,
    status: "upcoming" as const,
  }));
  const nextSteps = [
    ...state.steps.slice(0, targetIndex),
    ...replacementSteps,
    ...state.steps.slice(targetIndex + 1),
  ];

  return {
    ...state,
    version: state.version + 1,
    steps: normalizeCurrentStep(nextSteps),
    friction: null,
    proposal: null,
    history: [...state.history, snapshot(state)].slice(-12),
    activity: [
      activity("proposal_accepted", "You accepted a smaller first step.", "you"),
      ...state.activity,
    ].slice(0, 12),
  };
}

export function onePathReducer(
  state: OnePathState,
  action: OnePathAction,
): OnePathState {
  switch (action.type) {
    case "SET_GOAL": {
      const goal = action.goal.trim();
      if (!goal) return state;

      return {
        ...state,
        version: state.version + 1,
        phase: "goal_ready",
        goal,
        pathTitle: "",
        steps: [],
        friction: null,
        proposal: null,
        history: [],
        activity: [
          activity("goal_set", "You shared what you need help with.", "you"),
        ],
      };
    }

    case "STAGE_PROPOSAL":
      return {
        ...state,
        version: state.version + 1,
        proposal: action.proposal,
        activity: [
          activity(
            "proposal_received",
            action.proposal.type === "initial_path"
              ? "Your agent suggested a path."
              : "Your agent suggested a smaller step.",
            action.proposal.createdBy === "agent" ? "agent" : "system",
          ),
          ...state.activity,
        ].slice(0, 12),
      };

    case "ACCEPT_PROPOSAL":
      if (!state.proposal) return state;
      return state.proposal.type === "initial_path"
        ? acceptInitialPath(state, state.proposal)
        : acceptAdaptation(state, state.proposal);

    case "KEEP_CURRENT":
      if (!state.proposal) return state;
      return {
        ...state,
        version: state.version + 1,
        proposal: null,
        activity: [
          activity("proposal_kept", "You kept the current path.", "you"),
          ...state.activity,
        ].slice(0, 12),
      };

    case "REPORT_TOO_MUCH": {
      const target = state.steps.find((step) => step.id === action.stepId);
      if (!target || target.status !== "current") return state;

      return {
        ...state,
        version: state.version + 1,
        friction: {
          stepId: action.stepId,
          type: "too_much",
          note: "The person says the current step feels like too much.",
        },
        activity: [
          activity("friction_shared", "You said this step feels like too much.", "you"),
          ...state.activity,
        ].slice(0, 12),
      };
    }

    case "COMPLETE_STEP": {
      const targetIndex = state.steps.findIndex((step) => step.id === action.stepId);
      if (targetIndex < 0 || state.steps[targetIndex].status === "completed") return state;

      const nextSteps = state.steps.map((step, index) =>
        index === targetIndex
          ? { ...step, status: "completed" as const, response: action.response?.trim() || step.response }
          : step,
      );

      return {
        ...state,
        version: state.version + 1,
        steps: normalizeCurrentStep(nextSteps),
        friction: null,
        history: [...state.history, snapshot(state)].slice(-12),
        activity: [
          activity(
            "step_completed",
            `Completed: ${state.steps[targetIndex].title}`,
            action.actor ?? "you",
          ),
          ...state.activity,
        ].slice(0, 12),
      };
    }

    case "ROLLBACK": {
      const previous = state.history.at(-1);
      if (!previous) return state;

      return {
        ...state,
        ...previous,
        version: state.version + 1,
        history: state.history.slice(0, -1),
        activity: [
          activity("rollback", "You undid the last accepted change.", "you"),
          ...state.activity,
        ].slice(0, 12),
      };
    }

    case "RESET":
      return { ...initialOnePathState, version: state.version + 1 };

    case "HYDRATE":
      return action.state;

    default:
      return state;
  }
}

export function getPublicState(state: OnePathState) {
  const currentStep = state.steps.find((step) => step.status === "current") ?? null;
  return {
    stateVersion: state.version,
    phase: state.phase,
    goal: state.goal || null,
    pathTitle: state.pathTitle || null,
    steps: state.steps,
    currentStep,
    frictionSignal: state.friction,
    pendingProposal: state.proposal
      ? {
          id: state.proposal.id,
          type: state.proposal.type,
          reason: state.proposal.reason,
          requiresHumanDecision: true,
        }
      : null,
    canUndo: state.history.length > 0,
  };
}

export function createSampleInitialProposal(
  createdBy: InitialPathProposal["createdBy"] = "preview",
): InitialPathProposal {
  return {
    id: createId("proposal"),
    type: "initial_path",
    title: "Start over, one step at a time",
    reason:
      "A short path lowers the pressure and keeps the first useful action visible.",
    createdBy,
    steps: [
      {
        id: createId("step"),
        title: "Complete your CV",
        detail: "Turn your recent work into a focused one-page story.",
        status: "current",
        kind: "standard",
      },
      {
        id: createId("step"),
        title: "Choose two roles to target",
        detail: "A narrow target makes the next search less noisy.",
        status: "upcoming",
        kind: "standard",
      },
      {
        id: createId("step"),
        title: "Find three promising openings",
        detail: "Start with a small list you can compare calmly.",
        status: "upcoming",
        kind: "standard",
      },
      {
        id: createId("step"),
        title: "Send one strong application",
        detail: "Make the first application count before building volume.",
        status: "upcoming",
        kind: "standard",
      },
    ],
  };
}

export function createSampleAdaptationProposal(
  targetStepId: string,
  createdBy: StepAdaptationProposal["createdBy"] = "preview",
): StepAdaptationProposal {
  return {
    id: createId("proposal"),
    type: "step_adaptation",
    targetStepId,
    title: "Let’s do one thing first",
    reason:
      "Starting with one concrete fact is easier than trying to write a full CV.",
    createdBy,
    replacementSteps: [
      {
        id: createId("step"),
        title: "Name your last role",
        prompt: "What was your last job?",
        detail: "Just the role and organization is enough for now.",
        status: "current",
        kind: "micro",
      },
      {
        id: createId("step"),
        title: "Name one thing you made better",
        prompt: "What became better because you were there?",
        detail: "One result will give your CV a strong starting point.",
        status: "upcoming",
        kind: "micro",
      },
    ],
  };
}

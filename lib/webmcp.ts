import {
  createId,
  getPublicState,
  type OnePathAction,
  type OnePathState,
  type PathStep,
} from "./onepath-state";

type RegistrationStatus =
  | { state: "registered"; count: number }
  | { state: "unavailable"; count: 0 }
  | { state: "error"; count: 0; message: string };

type RegisterOptions = {
  getState: () => OnePathState;
  applyAction: (action: OnePathAction) => OnePathState;
  onStatus: (status: RegistrationStatus) => void;
};

type InitialPathInput = {
  title: string;
  reason: string;
  steps: Array<{ title: string; detail?: string }>;
};

type AdaptationInput = {
  targetStepId: string;
  title: string;
  reason: string;
  replacementSteps: Array<{
    title: string;
    prompt?: string;
    detail?: string;
  }>;
};

type CompleteStepInput = { stepId: string; response?: string };

function cleanText(value: unknown, field: string, maxLength = 180) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${field} must be a non-empty string.`);
  }
  return value.trim().slice(0, maxLength);
}

function assertGoalReady(state: OnePathState) {
  if (!state.goal) {
    throw new Error("No user goal is available yet. Ask the person to share a goal first.");
  }
}

function toolResult(state: OnePathState, message: string) {
  return {
    ok: true,
    message,
    state: getPublicState(state),
  };
}

export function registerOnePathTools({
  getState,
  applyAction,
  onStatus,
}: RegisterOptions) {
  if (
    typeof document === "undefined" ||
    typeof document.modelContext?.registerTool !== "function"
  ) {
    onStatus({ state: "unavailable", count: 0 });
    return () => undefined;
  }

  const controller = new AbortController();

  const tools: ModelContextTool[] = [
    {
      name: "get_current_state",
      title: "Inspect the current ONEPATH state",
      description:
        "Read the person's current goal, path, progress, active step, friction signal, pending proposal, and undo availability. Use this before suggesting any change.",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      execute: async () => getPublicState(getState()),
    },
    {
      name: "propose_initial_path",
      title: "Suggest an initial path",
      description:
        "Stage a short path proposal for the goal already visible in ONEPATH. This does not apply the path. The person must accept or keep the current state in the page UI.",
      inputSchema: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description: "A calm, specific title for the path, under 80 characters.",
            maxLength: 80,
          },
          reason: {
            type: "string",
            description: "One short reason this path is a useful starting point.",
            maxLength: 220,
          },
          steps: {
            type: "array",
            minItems: 2,
            maxItems: 4,
            items: {
              type: "object",
              properties: {
                title: { type: "string", maxLength: 90 },
                detail: { type: "string", maxLength: 180 },
              },
              required: ["title"],
              additionalProperties: false,
            },
          },
        },
        required: ["title", "reason", "steps"],
        additionalProperties: false,
      },
      execute: async (rawInput) => {
        const input = rawInput as InitialPathInput;
        const current = getState();
        assertGoalReady(current);
        if (!Array.isArray(input.steps) || input.steps.length < 2 || input.steps.length > 4) {
          throw new Error("steps must contain between 2 and 4 items.");
        }

        const steps: PathStep[] = input.steps.map((step, index) => ({
          id: createId("step"),
          title: cleanText(step.title, `steps[${index}].title`, 90),
          detail:
            typeof step.detail === "string" && step.detail.trim()
              ? step.detail.trim().slice(0, 180)
              : undefined,
          status: index === 0 ? "current" : "upcoming",
          kind: "standard",
        }));

        const next = applyAction({
          type: "STAGE_PROPOSAL",
          proposal: {
            id: createId("proposal"),
            type: "initial_path",
            title: cleanText(input.title, "title", 80),
            reason: cleanText(input.reason, "reason", 220),
            steps,
            createdBy: "agent",
          },
        });
        return toolResult(
          next,
          "The path is visible as a proposal. Wait for the person to accept or keep the current state in the ONEPATH UI.",
        );
      },
    },
    {
      name: "propose_step_adaptation",
      title: "Suggest a smaller next step",
      description:
        "Stage a smaller or clearer replacement for one current path step when the page state shows friction. This does not apply the change; the person decides in the page UI.",
      inputSchema: {
        type: "object",
        properties: {
          targetStepId: {
            type: "string",
            description: "The exact current step ID returned by get_current_state.",
          },
          title: { type: "string", maxLength: 80 },
          reason: { type: "string", maxLength: 220 },
          replacementSteps: {
            type: "array",
            minItems: 1,
            maxItems: 3,
            items: {
              type: "object",
              properties: {
                title: { type: "string", maxLength: 90 },
                prompt: { type: "string", maxLength: 120 },
                detail: { type: "string", maxLength: 180 },
              },
              required: ["title"],
              additionalProperties: false,
            },
          },
        },
        required: ["targetStepId", "title", "reason", "replacementSteps"],
        additionalProperties: false,
      },
      execute: async (rawInput) => {
        const input = rawInput as AdaptationInput;
        const current = getState();
        const targetStepId = cleanText(input.targetStepId, "targetStepId", 120);
        const target = current.steps.find((step) => step.id === targetStepId);
        if (!target || target.status !== "current") {
          throw new Error("targetStepId must identify the current incomplete step.");
        }
        if (!current.friction || current.friction.stepId !== targetStepId) {
          throw new Error(
            "No matching friction signal is present. Do not simplify a step without the person's signal.",
          );
        }
        if (
          !Array.isArray(input.replacementSteps) ||
          input.replacementSteps.length < 1 ||
          input.replacementSteps.length > 3
        ) {
          throw new Error("replacementSteps must contain between 1 and 3 items.");
        }

        const replacementSteps: PathStep[] = input.replacementSteps.map((step, index) => ({
          id: createId("step"),
          title: cleanText(step.title, `replacementSteps[${index}].title`, 90),
          prompt:
            typeof step.prompt === "string" && step.prompt.trim()
              ? step.prompt.trim().slice(0, 120)
              : undefined,
          detail:
            typeof step.detail === "string" && step.detail.trim()
              ? step.detail.trim().slice(0, 180)
              : undefined,
          status: index === 0 ? "current" : "upcoming",
          kind: "micro",
        }));

        const next = applyAction({
          type: "STAGE_PROPOSAL",
          proposal: {
            id: createId("proposal"),
            type: "step_adaptation",
            targetStepId,
            title: cleanText(input.title, "title", 80),
            reason: cleanText(input.reason, "reason", 220),
            replacementSteps,
            createdBy: "agent",
          },
        });
        return toolResult(
          next,
          "The smaller step is visible as a proposal. The person must accept it in the ONEPATH UI.",
        );
      },
    },
    {
      name: "mark_step_complete",
      title: "Mark a path step complete",
      description:
        "Mark one visible path step complete after the person has provided the requested answer or explicitly said it is done. This is reversible with ONEPATH's Undo control.",
      inputSchema: {
        type: "object",
        properties: {
          stepId: {
            type: "string",
            description: "The exact step ID returned by get_current_state.",
          },
          response: {
            type: "string",
            description: "Optional concise answer or evidence supplied by the person.",
            maxLength: 240,
          },
        },
        required: ["stepId"],
        additionalProperties: false,
      },
      execute: async (rawInput) => {
        const input = rawInput as CompleteStepInput;
        const current = getState();
        const stepId = cleanText(input.stepId, "stepId", 120);
        const target = current.steps.find((step) => step.id === stepId);
        if (!target || target.status !== "current") {
          throw new Error("stepId must identify the current incomplete step.");
        }

        const next = applyAction({
          type: "COMPLETE_STEP",
          stepId,
          response:
            typeof input.response === "string" ? input.response.slice(0, 240) : undefined,
          actor: "agent",
        });
        return toolResult(next, "The step is complete and the next step is now visible. Undo remains available.");
      },
    },
    {
      name: "rollback_last_change",
      title: "Undo the last accepted change",
      description:
        "Restore the previous ONEPATH state. Use only when the person asks to undo the last accepted path change or completed step.",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: async () => {
        const current = getState();
        if (current.history.length === 0) {
          throw new Error("There is no accepted change to undo.");
        }
        const next = applyAction({ type: "ROLLBACK" });
        return toolResult(next, "The previous ONEPATH state has been restored.");
      },
    },
  ];

  Promise.all(
    tools.map((tool) =>
      document.modelContext!.registerTool(tool, { signal: controller.signal }),
    ),
  )
    .then(() => onStatus({ state: "registered", count: tools.length }))
    .catch((error: unknown) => {
      const message = error instanceof Error ? error.message : "Tool registration failed.";
      onStatus({ state: "error", count: 0, message });
    });

  return () => controller.abort();
}

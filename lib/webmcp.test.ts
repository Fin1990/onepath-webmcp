import { afterEach, describe, expect, it, vi } from "vitest";
import {
  initialOnePathState,
  onePathReducer,
  type OnePathAction,
  type OnePathState,
} from "./onepath-state";
import { registerOnePathTools } from "./webmcp";

describe("ONEPATH WebMCP contract", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(globalThis, "document");
  });

  it("registers exactly the five scoped tools and no self-approval tool", async () => {
    const registered: ModelContextTool[] = [];
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        modelContext: {
          registerTool: vi.fn(async (tool: ModelContextTool) => {
            registered.push(tool);
          }),
        },
      },
    });

    let state: OnePathState = initialOnePathState;
    const applyAction = (action: OnePathAction) => {
      state = onePathReducer(state, action);
      return state;
    };
    const onStatus = vi.fn();
    const cleanup = registerOnePathTools({
      getState: () => state,
      applyAction,
      onStatus,
    });
    await Promise.resolve();
    await Promise.resolve();

    expect(registered.map((tool) => tool.name)).toEqual([
      "get_current_state",
      "propose_initial_path",
      "propose_step_adaptation",
      "mark_step_complete",
      "rollback_last_change",
    ]);
    expect(registered.some((tool) => tool.name.includes("accept"))).toBe(false);
    expect(registered[0].annotations?.readOnlyHint).toBe(true);
    expect(onStatus).toHaveBeenCalledWith({ state: "registered", count: 5 });
    cleanup();
  });

  it("stages an agent path without applying it", async () => {
    const registered: ModelContextTool[] = [];
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        modelContext: {
          registerTool: vi.fn(async (tool: ModelContextTool) => registered.push(tool)),
        },
      },
    });

    let state = onePathReducer(initialOnePathState, {
      type: "SET_GOAL",
      goal: "I need a way forward.",
    });
    registerOnePathTools({
      getState: () => state,
      applyAction: (action) => {
        state = onePathReducer(state, action);
        return state;
      },
      onStatus: vi.fn(),
    });
    await Promise.resolve();

    const propose = registered.find((tool) => tool.name === "propose_initial_path");
    await propose?.execute(
      {
        title: "A clear way forward",
        reason: "Four small steps make the next action visible.",
        steps: [
          { title: "Take stock" },
          { title: "Capture recent work" },
          { title: "Choose a target" },
        ],
      },
      { signal: new AbortController().signal },
    );

    expect(state.proposal?.type).toBe("initial_path");
    expect(state.steps).toEqual([]);
    expect(state.phase).toBe("goal_ready");
  });
});

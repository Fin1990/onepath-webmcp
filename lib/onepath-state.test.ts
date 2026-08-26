import { describe, expect, it } from "vitest";
import {
  createSampleAdaptationProposal,
  createSampleInitialProposal,
  initialOnePathState,
  onePathReducer,
} from "./onepath-state";

describe("ONEPATH state model", () => {
  it("moves from a goal to a human-approved path", () => {
    const goalState = onePathReducer(initialOnePathState, {
      type: "SET_GOAL",
      goal: "I lost my job and do not know where to start.",
    });
    expect(goalState.phase).toBe("goal_ready");

    const staged = onePathReducer(goalState, {
      type: "STAGE_PROPOSAL",
      proposal: createSampleInitialProposal("agent"),
    });
    expect(staged.phase).toBe("goal_ready");
    expect(staged.proposal?.type).toBe("initial_path");
    expect(staged.steps).toHaveLength(0);

    const accepted = onePathReducer(staged, { type: "ACCEPT_PROPOSAL" });
    expect(accepted.phase).toBe("path");
    expect(accepted.proposal).toBeNull();
    expect(accepted.steps).toHaveLength(4);
    expect(accepted.steps[0].status).toBe("current");
    expect(accepted.history).toHaveLength(1);
  });

  it("keeps a staged agent suggestion unapplied until the person accepts", () => {
    const goalState = onePathReducer(initialOnePathState, {
      type: "SET_GOAL",
      goal: "Help me start over.",
    });
    const staged = onePathReducer(goalState, {
      type: "STAGE_PROPOSAL",
      proposal: createSampleInitialProposal("agent"),
    });

    expect(staged.steps).toEqual([]);
    const kept = onePathReducer(staged, { type: "KEEP_CURRENT" });
    expect(kept.steps).toEqual([]);
    expect(kept.proposal).toBeNull();
  });

  it("replaces an overwhelming step with smaller steps and preserves undo", () => {
    const goalState = onePathReducer(initialOnePathState, {
      type: "SET_GOAL",
      goal: "Help me start over.",
    });
    const stagedPath = onePathReducer(goalState, {
      type: "STAGE_PROPOSAL",
      proposal: createSampleInitialProposal("agent"),
    });
    const pathState = onePathReducer(stagedPath, { type: "ACCEPT_PROPOSAL" });
    const originalCurrent = pathState.steps[0];
    const friction = onePathReducer(pathState, {
      type: "REPORT_TOO_MUCH",
      stepId: originalCurrent.id,
    });
    const stagedAdaptation = onePathReducer(friction, {
      type: "STAGE_PROPOSAL",
      proposal: createSampleAdaptationProposal(originalCurrent.id, "agent"),
    });

    expect(stagedAdaptation.steps[0].title).toBe("Complete your CV");
    const accepted = onePathReducer(stagedAdaptation, { type: "ACCEPT_PROPOSAL" });
    expect(accepted.steps[0].title).toBe("Name your last role");
    expect(accepted.steps[0].kind).toBe("micro");
    expect(accepted.friction).toBeNull();

    const rolledBack = onePathReducer(accepted, { type: "ROLLBACK" });
    expect(rolledBack.steps[0].title).toBe("Complete your CV");
    expect(rolledBack.friction?.type).toBe("too_much");
  });

  it("shows visible progress after a micro-step and can undo it", () => {
    const goalState = onePathReducer(initialOnePathState, {
      type: "SET_GOAL",
      goal: "Help me start over.",
    });
    const stagedPath = onePathReducer(goalState, {
      type: "STAGE_PROPOSAL",
      proposal: createSampleInitialProposal("agent"),
    });
    const pathState = onePathReducer(stagedPath, { type: "ACCEPT_PROPOSAL" });
    const friction = onePathReducer(pathState, {
      type: "REPORT_TOO_MUCH",
      stepId: pathState.steps[0].id,
    });
    const stagedAdaptation = onePathReducer(friction, {
      type: "STAGE_PROPOSAL",
      proposal: createSampleAdaptationProposal(pathState.steps[0].id, "agent"),
    });
    const adapted = onePathReducer(stagedAdaptation, { type: "ACCEPT_PROPOSAL" });
    const completed = onePathReducer(adapted, {
      type: "COMPLETE_STEP",
      stepId: adapted.steps[0].id,
      response: "Event Operations Manager",
      actor: "you",
    });

    expect(completed.steps[0].status).toBe("completed");
    expect(completed.steps[0].response).toBe("Event Operations Manager");
    expect(completed.steps[1].status).toBe("current");

    const undone = onePathReducer(completed, { type: "ROLLBACK" });
    expect(undone.steps[0].status).toBe("current");
    expect(undone.steps[0].response).toBeUndefined();
  });
});

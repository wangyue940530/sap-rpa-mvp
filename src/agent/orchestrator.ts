import { inspectPage } from "../executor/inspector.js";
import { matchScreenSignature } from "../knowledge/matcher.js";
import { retrieveKnowledge } from "../knowledge/retriever.js";
import type { TaskRunInput, TaskRunResult } from "./types.js";
import { buildPlan } from "./planner.js";
import { validatePlan } from "./validator.js";

export async function runTask(input: TaskRunInput): Promise<TaskRunResult> {
  const snapshot =
    input.snapshot || (await inspectPage({ simulate: input.simulate !== false }));
  const matches = await matchScreenSignature(snapshot);
  const matchedScreen = matches[0]?.score ? matches[0] : null;
  const knowledgeHits = await retrieveKnowledge({
    snapshot,
    matchedScreen,
    userGoal: input.userGoal
  });
  const evidence = knowledgeHits.map(
    (item) => `${item.source}: ${item.title} ${item.content}`.trim()
  );
  const suggestedActions = await buildPlan({
    userGoal: input.userGoal,
    snapshot,
    evidence
  });
  const validation = validatePlan(suggestedActions);

  return {
    taskId: input.taskId,
    userGoal: input.userGoal,
    snapshot,
    matchedScreen,
    evidence,
    suggestedActions,
    validation
  };
}

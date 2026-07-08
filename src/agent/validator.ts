import { allowedActions } from "../protocol/actionProtocol.js";
import { riskPolicy } from "../protocol/riskPolicy.js";
import type { SuggestedAction } from "./types.js";

export function validatePlan(actions: SuggestedAction[]) {
  const approvalsRequiredFor: string[] = [];

  for (const action of actions) {
    if (!allowedActions.includes(action.action)) {
      throw new Error(`Unsupported action: ${action.action}`);
    }

    if (riskPolicy[action.action] === "high") {
      approvalsRequiredFor.push(action.id);
    }
  }

  return {
    ok: true,
    approvalsRequiredFor
  };
}

import type { ActionName } from "../protocol/actionProtocol.js";

export type ScreenSnapshot = {
  title: string;
  visibleLabels: string[];
  visibleButtons: string[];
  tableHeaders: string[];
  statusBarText: string;
  source: "mock" | "live";
};

export type SuggestedAction = {
  id: string;
  action: ActionName;
  args: Record<string, unknown>;
  risk: "low" | "medium" | "high";
  reason: string;
};

export type MatchedScreen = {
  screenId: string;
  tcode: string;
  score: number;
  matchedLabels: string[];
  matchedButtons: string[];
  matchedTitle: boolean;
};

export type TaskRunInput = {
  taskId: string;
  userGoal: string;
  snapshot?: ScreenSnapshot;
  simulate?: boolean;
};

export type TaskRunResult = {
  taskId: string;
  userGoal: string;
  snapshot: ScreenSnapshot;
  matchedScreen: MatchedScreen | null;
  evidence: string[];
  suggestedActions: SuggestedAction[];
  validation: {
    ok: boolean;
    approvalsRequiredFor: string[];
  };
};

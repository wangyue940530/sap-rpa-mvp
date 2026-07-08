import type { ScreenSnapshot, SuggestedAction } from "./types.js";
import { riskPolicy } from "../protocol/riskPolicy.js";

export async function buildPlan(input: {
  userGoal: string;
  snapshot: ScreenSnapshot;
  evidence: string[];
}): Promise<SuggestedAction[]> {
  const normalizedGoal = input.userGoal.toLowerCase();
  const actions: SuggestedAction[] = [];

  const addAction = (
    id: string,
    action: keyof typeof riskPolicy,
    args: Record<string, unknown>,
    reason: string
  ) => {
    actions.push({
      id,
      action,
      args,
      risk: riskPolicy[action],
      reason
    });
  };

  if (normalizedGoal.includes("采购申请") || normalizedGoal.includes("pr")) {
    addAction(
      "a1",
      "open_tcode",
      { tcode: "ME51N" },
      "用户目标与采购申请流程匹配，先进入 ME51N"
    );

    if (input.snapshot.visibleLabels.includes("Plant")) {
      addAction(
        "a2",
        "fill_field",
        { field: "Plant", value: "1000" },
        "命中必填字段 Plant"
      );
    }

    if (input.snapshot.visibleLabels.includes("Material")) {
      addAction(
        "a3",
        "fill_field",
        { field: "Material", value: "MAT001" },
        "命中必填字段 Material"
      );
    }

    addAction(
      "a4",
      "save",
      {},
      "保存会创建或更新业务单据，必须保留人工确认"
    );
  }

  if (actions.length === 0) {
    addAction(
      "a1",
      "inspect_page",
      {},
      "当前未能可靠命中业务流程，先保留只读探查动作"
    );
    addAction(
      "a2",
      "read_status_bar",
      {},
      "读取状态栏帮助判断当前页面状态"
    );
  }

  return actions;
}

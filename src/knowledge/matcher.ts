import type { MatchedScreen, ScreenSnapshot } from "../agent/types.js";
import { listScreens } from "./repositories/screenRepo.js";

export async function matchScreenSignature(
  snapshot: ScreenSnapshot
): Promise<MatchedScreen[]> {
  const screens = await listScreens();

  const matches = screens.map((screen) => {
    const matchedLabels = (screen.visible_labels || []).filter((label) =>
      snapshot.visibleLabels.includes(label)
    );
    const matchedButtons = (screen.toolbar_buttons || []).filter((button) =>
      snapshot.visibleButtons.includes(button)
    );
    const matchedTitle = (screen.title_patterns || []).some((pattern) =>
      snapshot.title.toLowerCase().includes(pattern.toLowerCase())
    );

    const labelScore = matchedLabels.length * 2;
    const buttonScore = matchedButtons.length;
    const titleScore = matchedTitle ? 3 : 0;
    const score = labelScore + buttonScore + titleScore;

    return {
      screenId: screen.screen_id,
      tcode: screen.tcode,
      score,
      matchedLabels,
      matchedButtons,
      matchedTitle
    } satisfies MatchedScreen;
  });

  return matches.sort((left, right) => right.score - left.score);
}

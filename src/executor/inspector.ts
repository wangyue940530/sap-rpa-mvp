import type { ScreenSnapshot } from "../agent/types.js";
import type { SapAwarePage } from "./browser.js";

type InspectOptions = {
  page?: SapAwarePage;
  simulate?: boolean;
};

export async function inspectPage(
  options: InspectOptions = {}
): Promise<ScreenSnapshot> {
  if (options.simulate || !options.page) {
    return buildMockSnapshot();
  }

  const { page } = options;
  const title = await page.title();
  const visibleLabels = await page.locator("label, span").allInnerTexts();
  const visibleButtons = await page
    .locator("button, input[type='button'], input[type='submit']")
    .allInnerTexts();
  const tableHeaders = await page.locator("th").allInnerTexts();
  const statusBarText = await readStatusBarText(page);

  return {
    title,
    visibleLabels: normalizeTexts(visibleLabels),
    visibleButtons: normalizeTexts(visibleButtons),
    tableHeaders: normalizeTexts(tableHeaders),
    statusBarText,
    source: "live"
  };
}

async function readStatusBarText(page: SapAwarePage): Promise<string> {
  if (typeof page.getByRoleSID === "function") {
    try {
      const text = await page
        .getByRoleSID("statusBar", { sub: "sbar" })
        .innerText?.();

      if (text) {
        return text.trim();
      }
    } catch {
      // Fall back to raw DOM inspection when SAP locator is unavailable.
    }
  }

  const fallbackTexts = await page
    .locator("[lsdata*='sbar'], [id*='sbar'], .sap-statusbar")
    .allInnerTexts();

  return normalizeTexts(fallbackTexts)[0] || "";
}

function normalizeTexts(values: string[]): string[] {
  return values
    .map((value) => value.trim())
    .filter(Boolean)
    .filter((value, index, array) => array.indexOf(value) === index);
}

function buildMockSnapshot(): ScreenSnapshot {
  return {
    title: "Create Purchase Requisition",
    visibleLabels: ["Plant", "Purchasing Group", "Material"],
    visibleButtons: ["Check", "Save", "Back"],
    tableHeaders: ["Item", "Material", "Quantity"],
    statusBarText: "",
    source: "mock"
  };
}

import { chromium, type Browser, type Page } from "playwright";

export type SapAwarePage = Page & {
  locateSID?: (sid: string) => {
    allInnerTexts?: () => Promise<string[]>;
    first?: () => unknown;
    innerText?: () => Promise<string>;
  };
  getByRoleSID?: (
    role: string,
    options?: Record<string, string | number>
  ) => {
    innerText?: () => Promise<string>;
  };
};

export async function createBrowser(): Promise<Browser> {
  return chromium.launch({ headless: false });
}

export async function createSapPage(browser?: Browser): Promise<SapAwarePage> {
  const runtimeBrowser = browser || (await createBrowser());
  const context = await runtimeBrowser.newContext();
  const page = await context.newPage();
  return page as SapAwarePage;
}

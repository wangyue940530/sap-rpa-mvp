import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { ScreenKnowledge } from "../types.js";

const screensDir = path.resolve(process.cwd(), "knowledge", "screens");

export async function listScreens(): Promise<ScreenKnowledge[]> {
  const files = await readdir(screensDir);
  const jsonFiles = files.filter((file) => file.endsWith(".json"));

  const items = await Promise.all(
    jsonFiles.map(async (file) => {
      const filePath = path.join(screensDir, file);
      const content = await readFile(filePath, "utf8");
      return JSON.parse(content) as ScreenKnowledge;
    })
  );

  return items;
}

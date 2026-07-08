import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { FieldKnowledge } from "../types.js";

const fieldsDir = path.resolve(process.cwd(), "knowledge", "fields");

export async function listFields(): Promise<FieldKnowledge[]> {
  const files = await readdir(fieldsDir);
  const jsonFiles = files.filter((file) => file.endsWith(".json"));

  const items = await Promise.all(
    jsonFiles.map(async (file) => {
      const filePath = path.join(fieldsDir, file);
      const content = await readFile(filePath, "utf8");
      return JSON.parse(content) as FieldKnowledge[];
    })
  );

  return items.flat();
}

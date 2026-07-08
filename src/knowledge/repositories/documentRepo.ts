import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { KnowledgeHit } from "../types.js";

const sopDir = path.resolve(process.cwd(), "knowledge", "sop");

export async function listDocuments(): Promise<KnowledgeHit[]> {
  const files = await readdir(sopDir);
  const markdownFiles = files.filter((file) => file.endsWith(".md"));

  const docs = await Promise.all(
    markdownFiles.map(async (file) => {
      const filePath = path.join(sopDir, file);
      const content = await readFile(filePath, "utf8");

      return {
        source: "sop",
        title: file,
        content
      } satisfies KnowledgeHit;
    })
  );

  return docs;
}

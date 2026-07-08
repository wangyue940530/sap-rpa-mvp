import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { TransactionKnowledge } from "../types.js";

const transactionsDir = path.resolve(process.cwd(), "knowledge", "transactions");

export async function listTransactions(): Promise<TransactionKnowledge[]> {
  const files = await readdir(transactionsDir);
  const jsonFiles = files.filter((file) => file.endsWith(".json"));

  const items = await Promise.all(
    jsonFiles.map(async (file) => {
      const filePath = path.join(transactionsDir, file);
      const content = await readFile(filePath, "utf8");
      return JSON.parse(content) as TransactionKnowledge;
    })
  );

  return items;
}

import type { MatchedScreen, ScreenSnapshot } from "../agent/types.js";
import type { KnowledgeHit } from "./types.js";
import { listDocuments } from "./repositories/documentRepo.js";
import { listFields } from "./repositories/fieldRepo.js";
import { listTransactions } from "./repositories/transactionRepo.js";

export async function retrieveKnowledge(input: {
  snapshot: ScreenSnapshot;
  matchedScreen: MatchedScreen | null;
  userGoal: string;
}): Promise<KnowledgeHit[]> {
  const { matchedScreen, userGoal } = input;
  const hits: KnowledgeHit[] = [];

  if (!matchedScreen) {
    return hits;
  }

  const [transactions, fields, documents] = await Promise.all([
    listTransactions(),
    listFields(),
    listDocuments()
  ]);

  const transaction = transactions.find(
    (item) => item.tcode === matchedScreen.tcode
  );

  if (transaction) {
    hits.push({
      source: "transaction",
      title: `${transaction.tcode} ${transaction.name}`,
      content: transaction.purpose || ""
    });
  }

  const screenFields = fields.filter(
    (field) => field.screen_id === matchedScreen.screenId
  );

  for (const field of screenFields) {
    hits.push({
      source: "field",
      title: field.label,
      content: `required=${String(Boolean(field.required))}; examples=${(field.example_values || []).join(",")}`
    });
  }

  const goalText = userGoal.toLowerCase();
  const relatedDocuments = documents.filter((doc) => {
    const content = doc.content.toLowerCase();
    return (
      content.includes(matchedScreen.tcode.toLowerCase()) ||
      content.includes(goalText)
    );
  });

  hits.push(...relatedDocuments);

  return hits;
}

import { z } from "zod";

export const actionSchema = z.object({
  id: z.string(),
  action: z.string(),
  args: z.record(z.unknown()),
  risk: z.enum(["low", "medium", "high"]),
  reason: z.string()
});

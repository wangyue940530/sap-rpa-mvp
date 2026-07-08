import type { FastifyInstance } from "fastify";

export function registerApprovalRoutes(app: FastifyInstance) {
  app.post("/approvals/:id/approve", async () => ({ message: "Approve endpoint placeholder" }));
  app.post("/approvals/:id/reject", async () => ({ message: "Reject endpoint placeholder" }));
}

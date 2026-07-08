import type { FastifyInstance } from "fastify";

export function registerExecutionRoutes(app: FastifyInstance) {
  app.get("/executions/:id", async () => ({ message: "Execution detail endpoint placeholder" }));
}

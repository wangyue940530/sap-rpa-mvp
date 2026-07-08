import type { FastifyInstance } from "fastify";

export function registerKnowledgeRoutes(app: FastifyInstance) {
  app.get("/knowledge/debug", async () => ({ message: "Knowledge debug endpoint placeholder" }));
}

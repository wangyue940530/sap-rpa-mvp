import Fastify from "fastify";
import { registerTaskRoutes } from "./routes/tasks.js";
import { registerApprovalRoutes } from "./routes/approvals.js";
import { registerKnowledgeRoutes } from "./routes/knowledge.js";
import { registerExecutionRoutes } from "./routes/executions.js";

const app = Fastify({ logger: true });

app.get("/health", async () => ({ ok: true }));
registerTaskRoutes(app);
registerApprovalRoutes(app);
registerKnowledgeRoutes(app);
registerExecutionRoutes(app);

const port = Number(process.env.PORT || 3000);
app.listen({ port, host: "0.0.0.0" }).catch((error) => {
  app.log.error(error);
  process.exit(1);
});

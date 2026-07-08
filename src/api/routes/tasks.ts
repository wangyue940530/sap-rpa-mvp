import type { FastifyInstance } from "fastify";
import { inspectPage } from "../../executor/inspector.js";
import { runTask } from "../../agent/orchestrator.js";

export function registerTaskRoutes(app: FastifyInstance) {
  app.post("/tasks", async (request) => {
    const body = (request.body || {}) as {
      userGoal?: string;
      simulate?: boolean;
    };

    const userGoal = body.userGoal || "创建采购申请";

    return runTask({
      taskId: `task-${Date.now()}`,
      userGoal,
      simulate: body.simulate !== false
    });
  });

  app.post("/tasks/:id/inspect", async () => {
    return inspectPage({ simulate: true });
  });

  app.post("/tasks/:id/plan", async (request) => {
    const params = request.params as { id: string };
    const body = (request.body || {}) as {
      userGoal?: string;
      simulate?: boolean;
    };

    return runTask({
      taskId: params.id,
      userGoal: body.userGoal || "创建采购申请",
      simulate: body.simulate !== false
    });
  });
}

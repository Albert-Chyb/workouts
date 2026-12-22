import { createRoute } from "@hono/zod-openapi";
import { createRouter } from "../../shared/router";
import { listProgress } from "./repository";
import {
  progressError,
  progressParams,
  progressQuery,
  progressResponse,
} from "./schemas";

export const progressRoutes = createRouter();

progressRoutes.openapi(
  createRoute({
    method: "get",
    path: "/{routineId}/progress",
    request: { params: progressParams, query: progressQuery },
    responses: {
      200: {
        description: "Set progress for the requested routine and exercises",
        content: { "application/json": { schema: progressResponse } },
      },
      400: {
        description: "Invalid request",
        content: { "application/json": { schema: progressError } },
      },
    },
  }),
  async (c) => {
    const { routineId } = c.req.valid("param");
    const { exerciseIds } = c.req.valid("query");
    return c.json(await listProgress(routineId, exerciseIds), 200);
  },
);

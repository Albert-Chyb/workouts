import { z } from "@hono/zod-openapi";
import { positiveId } from "../../shared/schemas";
import { routine } from "./routine.schemas.ts";

export const routineParams = z.object({
  id: positiveId.pipe(routine.shape.id),
});

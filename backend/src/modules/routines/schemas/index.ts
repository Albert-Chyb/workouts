import { z } from "@hono/zod-openapi";
import { positiveId } from "../../../shared/schemas.ts";
import { routine } from "./routine.schemas.ts";

export const routineParams = z.object({
  id: positiveId.pipe(routine.shape.id),
});

export * from "./exercise.schemas.ts";
export * from "./routine.schemas.ts";
export * from "./set.schemas.ts";

import { z } from "@hono/zod-openapi";
import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import { exercises } from "../../db/schema";
import { positiveId } from "../../shared/schemas";

const exerciseRefinements = {
  name: (schema: z.ZodString) => schema.trim().min(1).max(80),
};

export const exercise = createSelectSchema(
  exercises,
  exerciseRefinements,
).openapi("Exercise");

export const exerciseInsert = createInsertSchema(exercises, exerciseRefinements)
  .strict()
  .openapi("ExerciseInsert");

export const exerciseUpdate = createUpdateSchema(exercises, exerciseRefinements)
  .required({ name: true })
  .strict()
  .openapi("ExerciseUpdate");

export const exerciseParams = z.object({
  id: positiveId.pipe(exercise.shape.id),
});

export type Exercise = z.infer<typeof exercise>;
export type ExerciseInsert = z.infer<typeof exerciseInsert>;
export type ExerciseUpdate = z.infer<typeof exerciseUpdate>;

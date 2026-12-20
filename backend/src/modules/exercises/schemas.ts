import { z } from "@hono/zod-openapi";
import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-orm/zod";
import {
  exercises,
  NAME_MIN_LENGTH,
  NAME_MAX_LENGTH,
} from "../../db/schema/exercises";
import { positiveId } from "../../shared/schemas";

const exerciseRefinements = {
  name: (schema: z.ZodString) =>
    schema.trim().min(NAME_MIN_LENGTH).max(NAME_MAX_LENGTH),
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

import { z } from "@hono/zod-openapi";
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import { workoutExerciseSets } from "../../../db/schema";

export const workoutSetPublicFields = {
  type: true,
  weight: true,
  repetitions: true,
} as const;

export const workoutSet = createSelectSchema(workoutExerciseSets).pick(
  workoutSetPublicFields,
);

export const workoutSetInsert = createInsertSchema(workoutExerciseSets, {
  weight: (s) => s.nonnegative().multipleOf(0.01),
  repetitions: (s) => s.positive(),
})
  .pick(workoutSetPublicFields)
  .strict();

export type WorkoutSet = z.infer<typeof workoutSet>;
export type WorkoutSetInsert = z.infer<typeof workoutSetInsert>;

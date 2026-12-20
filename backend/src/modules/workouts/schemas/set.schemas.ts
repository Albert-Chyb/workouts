import { z } from "@hono/zod-openapi";
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import {
  workoutExerciseSets,
  REPETITIONS_EXCLUSIVE_MIN,
  WEIGHT_MIN,
  WEIGHT_SCALE,
} from "../../../db/schema/workout-exercise-sets";

export const workoutSetPublicFields = {
  type: true,
  weight: true,
  repetitions: true,
} as const;

export const workoutSet = createSelectSchema(workoutExerciseSets).pick(
  workoutSetPublicFields,
);

export const workoutSetInsert = createInsertSchema(workoutExerciseSets, {
  repetitions: (schema) => schema.gt(REPETITIONS_EXCLUSIVE_MIN),
  weight: (schema) => schema.min(WEIGHT_MIN).multipleOf(10 ** -WEIGHT_SCALE),
})
  .pick(workoutSetPublicFields)
  .strict();

export type WorkoutSet = z.infer<typeof workoutSet>;
export type WorkoutSetInsert = z.infer<typeof workoutSetInsert>;

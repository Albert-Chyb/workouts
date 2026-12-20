import { z } from "@hono/zod-openapi";
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import { refineDecimal } from "../../../shared/schemas";
import {
  workoutExerciseSets,
  REPETITIONS_EXCLUSIVE_MIN,
  WEIGHT_MIN,
  WEIGHT_PRECISION,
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
  weight: (schema) =>
    refineDecimal(
      schema.min(WEIGHT_MIN, `Weight must be at least ${WEIGHT_MIN}`),
      { precision: WEIGHT_PRECISION, scale: WEIGHT_SCALE },
    ),
})
  .pick(workoutSetPublicFields)
  .strict();

export type WorkoutSet = z.infer<typeof workoutSet>;
export type WorkoutSetInsert = z.infer<typeof workoutSetInsert>;

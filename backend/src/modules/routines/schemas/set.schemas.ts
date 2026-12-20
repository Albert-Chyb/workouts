import { z } from "@hono/zod-openapi";
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import {
  routineExerciseSets,
  REPETITIONS_EXCLUSIVE_MIN,
  WEIGHT_MIN,
  WEIGHT_SCALE,
} from "../../../db/schema/routine-exercise-sets";

export const routineSetPublicFields = {
  type: true,
  weight: true,
  repetitions: true,
} as const;

export const routineSetSelect = createSelectSchema(routineExerciseSets).pick(
  routineSetPublicFields,
);

export const routineSetInsert = createInsertSchema(routineExerciseSets, {
  repetitions: (schema) => schema.gt(REPETITIONS_EXCLUSIVE_MIN),
  weight: (schema) => schema.min(WEIGHT_MIN).multipleOf(10 ** -WEIGHT_SCALE),
})
  .pick(routineSetPublicFields)
  .strict();

export type RoutineSetSelect = z.infer<typeof routineSetSelect>;

export type RoutineSetInsert = z.infer<typeof routineSetInsert>;

import { z } from "@hono/zod-openapi";
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import { refineDecimal } from "../../../shared/schemas";
import {
  routineExerciseSets,
  REPETITIONS_EXCLUSIVE_MIN,
  WEIGHT_MIN,
  WEIGHT_PRECISION,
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
  weight: (schema) =>
    refineDecimal(
      schema.min(WEIGHT_MIN, `Weight must be at least ${WEIGHT_MIN}`),
      { precision: WEIGHT_PRECISION, scale: WEIGHT_SCALE },
    ),
})
  .pick(routineSetPublicFields)
  .strict();

export type RoutineSetSelect = z.infer<typeof routineSetSelect>;

export type RoutineSetInsert = z.infer<typeof routineSetInsert>;

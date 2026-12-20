import { z } from "@hono/zod-openapi";
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import { routineExerciseSets } from "../../../db/schema";

export const routineSetPublicFields = {
  type: true,
  weight: true,
  repetitions: true,
} as const;

const refinements = {
  repetitions: (s: z.ZodNumber) => s.positive(),
  weight: (v: z.ZodNumber) => v.nonnegative().multipleOf(0.01),
};

export const routineSetSelect = createSelectSchema(routineExerciseSets).pick(
  routineSetPublicFields,
);

export const routineSetInsert = createInsertSchema(
  routineExerciseSets,
  refinements,
)
  .pick(routineSetPublicFields)
  .strict();

export type RoutineSetSelect = z.infer<typeof routineSetSelect>;

export type RoutineSetInsert = z.infer<typeof routineSetInsert>;

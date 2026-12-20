import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import { routineExercises } from "../../../db/schema";
import { z } from "@hono/zod-openapi";
import { routineSetInsert, routineSetSelect } from "./set.schemas.ts";

export const routineExercisePublicFields = {
  exerciseId: true,
} as const;

export const exercise = createSelectSchema(routineExercises)
  .pick(routineExercisePublicFields)
  .extend({ sets: z.array(routineSetSelect) });

export const exerciseInsert = createInsertSchema(routineExercises, {
  exerciseId: (s) => s.positive(),
})
  .pick(routineExercisePublicFields)
  .extend({ sets: z.array(routineSetInsert) })
  .strict();

export type RoutineExercise = z.infer<typeof exercise>;

export type RoutineExerciseInsert = z.infer<typeof exerciseInsert>;

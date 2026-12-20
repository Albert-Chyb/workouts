import { z } from "@hono/zod-openapi";
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import { workoutExercises } from "../../../db/schema";
import { workoutSet, workoutSetInsert } from "./set.schemas.ts";

export const workoutExercisePublicFields = {
  exerciseId: true,
  name: true,
} as const;

export const workoutExercise = createSelectSchema(workoutExercises)
  .pick(workoutExercisePublicFields)
  .extend({ sets: z.array(workoutSet) });

export const workoutExerciseInsert = createInsertSchema(workoutExercises, {
  exerciseId: (s) => s.positive(),
  name: (s) => s.trim().min(1).max(80),
})
  .pick(workoutExercisePublicFields)
  .extend({ sets: z.array(workoutSetInsert) })
  .strict();

export type WorkoutExercise = z.infer<typeof workoutExercise>;
export type WorkoutExerciseInsert = z.infer<typeof workoutExerciseInsert>;

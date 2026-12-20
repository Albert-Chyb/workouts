import { z } from "@hono/zod-openapi";
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import {
  workoutExercises,
  NAME_MIN_LENGTH,
  NAME_MAX_LENGTH,
} from "../../../db/schema/workout-exercises";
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
  name: (schema: z.ZodString) =>
    schema.trim().min(NAME_MIN_LENGTH).max(NAME_MAX_LENGTH),
})
  .pick(workoutExercisePublicFields)
  .extend({ sets: z.array(workoutSetInsert) })
  .strict();

export type WorkoutExercise = z.infer<typeof workoutExercise>;
export type WorkoutExerciseInsert = z.infer<typeof workoutExerciseInsert>;

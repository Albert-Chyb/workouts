import { z } from "@hono/zod-openapi";
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import { workouts } from "../../../db/schema";
import { workoutExercise, workoutExerciseInsert } from "./exercise.schemas.ts";

export const workout = createSelectSchema(workouts)
  .extend({ exercises: z.array(workoutExercise) })
  .openapi("Workout");

export const workoutInsert = createInsertSchema(workouts, {
  routineId: (s) => s.positive(),
  name: (s) => s.trim().min(1).max(80),
})
  .extend({
    exercises: z
      .array(workoutExerciseInsert)
      .refine(
        (rows) =>
          new Set(rows.map((row) => row.exerciseId)).size === rows.length,
        "Each exercise may appear only once",
      )
      .default([]),
  })
  .strict()
  .refine((row) => row.finishedAt >= row.startedAt, {
    path: ["finishedAt"],
    message: "Workout cannot finish before it starts",
  });

export type Workout = z.infer<typeof workout>;
export type WorkoutInsert = z.infer<typeof workoutInsert>;

export const workoutSummary = workout.omit({ exercises: true });
export type WorkoutSummary = z.infer<typeof workoutSummary>;

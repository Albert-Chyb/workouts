import { z } from "@hono/zod-openapi";
import { exercise, exerciseInsert } from "./exercise.schemas.ts";
import { createInsertSchema, createSelectSchema } from "drizzle-orm/zod";
import {
  routines,
  NAME_MIN_LENGTH,
  NAME_MAX_LENGTH,
} from "../../../db/schema/routines";

export const routinePublicFields = {
  id: true,
  name: true,
} as const;

const routineRefinements = {
  name: (schema: z.ZodString) =>
    schema.trim().min(NAME_MIN_LENGTH).max(NAME_MAX_LENGTH),
};

const exerciseList = z
  .array(exerciseInsert)
  .refine(
    (rows) => new Set(rows.map((row) => row.exerciseId)).size === rows.length,
    "Each exercise may appear only once",
  );

export const routine = createSelectSchema(routines, routineRefinements)
  .extend({ exercises: z.array(exercise) })
  .openapi("Routine");

export const routineInsert = createInsertSchema(routines, routineRefinements)
  .extend({ exercises: exerciseList.default([]) })
  .strict()
  .openapi("RoutineInsert");

export const routineSummary = routine.pick(routinePublicFields);

export type Routine = z.infer<typeof routine>;

export type RoutineInsert = z.infer<typeof routineInsert>;

export type RoutineSummary = z.infer<typeof routineSummary>;

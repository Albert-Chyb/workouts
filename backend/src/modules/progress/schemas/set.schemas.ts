import { z } from "@hono/zod-openapi";
import { createSelectSchema } from "drizzle-orm/zod";
import { routineExerciseSetProgress } from "../../../db/schema";

export const setProgressPublicFields = {
  exerciseId: true,
  setType: true,
  setPosition: true,
  weight: true,
  repetitions: true,
} as const;

export const setProgress = createSelectSchema(routineExerciseSetProgress)
  .pick(setProgressPublicFields)
  .strict();

export type SetProgress = z.infer<typeof setProgress>;

import { z } from "@hono/zod-openapi";
import { positiveId } from "../../../shared/schemas.ts";
import { workout, workoutInsert } from "./workout.schemas.ts";

export const workoutParams = z.object({
  id: positiveId.pipe(workout.shape.id.positive()),
});

const timestamp = z.iso.datetime({ offset: true });

export const workoutBody = z
  .strictObject({
    ...workoutInsert.shape,
    startedAt: timestamp,
    finishedAt: timestamp,
  })
  .transform((body): z.input<typeof workoutInsert> => ({
    ...body,
    startedAt: new Date(body.startedAt),
    finishedAt: new Date(body.finishedAt),
  }))
  .pipe(workoutInsert)
  .openapi("WorkoutInsert");

export type WorkoutBody = z.infer<typeof workoutBody>;

export const workoutResponse = workout
  .extend({
    startedAt: timestamp,
    finishedAt: timestamp,
  })
  .openapi("WorkoutResponse");

export const workoutSummaryResponse = workoutResponse.omit({ exercises: true });

export * from "./exercise.schemas.ts";
export * from "./workout.schemas.ts";
export * from "./set.schemas.ts";

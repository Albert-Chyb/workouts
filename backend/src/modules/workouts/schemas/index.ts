import { z } from "@hono/zod-openapi";
import { workout, workoutInsert } from "./workout.schemas.ts";

export const workoutParams = z.object({
  id: workout.shape.id,
});

const timestamp = z.iso.datetime({ offset: true });

const bodySchema = z.strictObject({
  ...workoutInsert.shape,
  startedAt: timestamp,
  finishedAt: timestamp,
});

function parseDates(
  body: z.output<typeof bodySchema>,
): z.input<typeof workoutInsert> {
  return {
    ...body,
    startedAt: new Date(body.startedAt),
    finishedAt: new Date(body.finishedAt),
  };
}

export const workoutUpdateBody = bodySchema
  .transform(parseDates)
  .pipe(workoutInsert)
  .openapi("WorkoutUpdate");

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

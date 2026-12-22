import { z } from "@hono/zod-openapi";
import { positiveId } from "../../../shared/schemas";
import { routineParams } from "../../routines/schemas";
import { setProgress } from "./set.schemas.ts";

export const progressParams = z.object({
  routineId: routineParams.shape.id,
});

export const progressQuery = z.object({
  exerciseIds: z
    .codec(
      z.string(),
      z.array(positiveId(setProgress.shape.exerciseId)).min(1),
      {
        decode: (value) => value.split(",").map((id) => id.trim()),
        encode: (ids) => ids.join(","),
      },
    )
    .openapi({ example: "1,2,3", description: "Comma-separated exercise IDs" }),
});

export const progressResponse = z.array(setProgress);

export const progressError = z.object({ message: z.string() });

export * from "./set.schemas.ts";

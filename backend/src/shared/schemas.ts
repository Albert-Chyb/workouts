import { z } from "@hono/zod-openapi";

export const positiveId = z
  .string()
  .regex(z.regexes.integer)
  .transform((value) => Number.parseInt(value));

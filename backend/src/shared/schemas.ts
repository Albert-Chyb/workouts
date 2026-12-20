import { z } from "@hono/zod-openapi";

export const positiveId = z.codec(
  z.string().regex(z.regexes.integer),
  z.int().positive(),
  {
    decode: (v) => Number.parseInt(v),
    encode: (v) => v.toString(),
  },
);

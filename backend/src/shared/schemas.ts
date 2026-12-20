import { z } from "@hono/zod-openapi";

export function refineDecimal<T extends z.ZodNumber>(
  schema: T,
  { precision, scale }: { precision: number; scale: number },
): T {
  const limit = 10 ** (precision - scale);
  return schema.lt(limit).multipleOf(10 ** -scale);
}

export const positiveId = z.codec(
  z.string().regex(z.regexes.integer),
  z.int().positive(),
  {
    decode: (v) => Number.parseInt(v),
    encode: (v) => v.toString(),
  },
);

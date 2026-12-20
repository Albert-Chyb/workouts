import { z } from "@hono/zod-openapi";

export function refineDecimal<T extends z.ZodNumber>(
  schema: T,
  { precision, scale }: { precision: number; scale: number },
): T {
  const limit = 10 ** (precision - scale);
  return schema.lt(limit).multipleOf(10 ** -scale);
}

export function positiveId(schema: z.ZodNumber) {
  return z.codec(z.string().regex(z.regexes.integer), schema.positive(), {
    decode: (v) => Number.parseInt(v),
    encode: (v) => v.toString(),
  });
}

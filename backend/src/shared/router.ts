import { OpenAPIHono } from "@hono/zod-openapi";

export function createRouter() {
  return new OpenAPIHono({
    defaultHook(result, c) {
      if (!result.success) {
        return c.json(
          { message: result.error.issues[0]?.message ?? "Invalid request" },
          400,
        );
      }
    },
  });
}

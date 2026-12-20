import type { ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import { BadRequestError, ConflictError, NotFoundError } from "./errors";

export const handleError: ErrorHandler = (err, c) => {
  if (err instanceof BadRequestError) return c.json({ message: err.message }, 400);
  if (err instanceof NotFoundError) return c.json({ message: err.message }, 404);
  if (err instanceof ConflictError) return c.json({ message: err.message }, 409);
  if (err instanceof HTTPException) return err.getResponse();

  console.error(err);
  return c.json({ message: "Internal Server Error" }, 500);
};

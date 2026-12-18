import { createRoute, z } from "@hono/zod-openapi";
import { RoutineExerciseNotFoundError, RoutineNotFoundError } from "./errors";
import {
  createRoutine,
  deleteRoutine,
  getRoutine,
  listRoutines,
  updateRoutine,
} from "./repository";
import { createRouter } from "../../shared/router";
import { routineParams } from "./schemas";
import { routine, routineInsert } from "./routine.schemas.ts";

export const routineRoutes = createRouter();

const error = z.object({ message: z.string() });

routineRoutes.openapi(
  createRoute({
    method: "get",
    path: "/",
    responses: {
      200: {
        description: "Routines ordered by ID",
        content: { "application/json": { schema: z.array(routine) } },
      },
    },
  }),
  async (c) => {
    const rows = await listRoutines();
    return c.json(rows, 200);
  },
);

routineRoutes.openapi(
  createRoute({
    method: "post",
    path: "/",
    request: {
      body: {
        description: "Routine with exercises and sets in array order",
        content: { "application/json": { schema: routineInsert } },
        required: true,
      },
    },
    responses: {
      201: {
        description: "Created routine",
        content: { "application/json": { schema: routine } },
      },
      400: {
        description: "Invalid request",
        content: { "application/json": { schema: error } },
      },
    },
  }),
  async (c) => {
    try {
      const row = await createRoutine(c.req.valid("json"));
      return c.json(row, 201);
    } catch (err) {
      if (err instanceof RoutineExerciseNotFoundError)
        return c.json({ message: err.message }, 400);
      throw err;
    }
  },
);

routineRoutes.openapi(
  createRoute({
    path: "/{id}",
    request: { params: routineParams },
    method: "get",
    responses: {
      200: {
        description: "Routine",
        content: { "application/json": { schema: routine } },
      },
      400: {
        description: "Invalid request",
        content: { "application/json": { schema: error } },
      },
      404: {
        description: "Routine not found",
        content: { "application/json": { schema: error } },
      },
    },
  }),
  async (c) => {
    const { id } = c.req.valid("param");
    try {
      return c.json(await getRoutine(id), 200);
    } catch (err) {
      if (err instanceof RoutineNotFoundError)
        return c.json({ message: err.message }, 404);
      throw err;
    }
  },
);

routineRoutes.openapi(
  createRoute({
    path: "/{id}",
    method: "put",
    request: {
      params: routineParams,
      body: {
        description: "Complete routine in exercise and set order",
        content: { "application/json": { schema: routineInsert } },
        required: true,
      },
    },
    responses: {
      200: {
        description: "Replaced routine",
        content: { "application/json": { schema: routine } },
      },
      400: {
        description: "Invalid request",
        content: { "application/json": { schema: error } },
      },
      404: {
        description: "Routine not found",
        content: { "application/json": { schema: error } },
      },
    },
  }),
  async (c) => {
    try {
      const row = await updateRoutine(
        c.req.valid("param").id,
        c.req.valid("json"),
      );
      return c.json(row, 200);
    } catch (err) {
      if (err instanceof RoutineNotFoundError)
        return c.json({ message: err.message }, 404);
      if (err instanceof RoutineExerciseNotFoundError)
        return c.json({ message: err.message }, 400);
      throw err;
    }
  },
);

routineRoutes.openapi(
  createRoute({
    path: "/{id}",
    request: { params: routineParams },
    method: "delete",
    responses: {
      200: {
        description: "Deleted routine",
        content: { "application/json": { schema: routine } },
      },
      204: { description: "Routine did not exist" },
      400: {
        description: "Invalid request",
        content: { "application/json": { schema: error } },
      },
    },
  }),
  async (c) => {
    const { id } = c.req.valid("param");
    try {
      return c.json(await deleteRoutine(id), 200);
    } catch (err) {
      if (err instanceof RoutineNotFoundError) return c.body(null, 204);
      throw err;
    }
  },
);

import { createRoute, z } from "@hono/zod-openapi";
import { eq } from "drizzle-orm";
import { database } from "../../db/database";
import { isForeignKeyViolation } from "../../db/errors";
import {
  exercises,
  routineExercisesExerciseIdFk,
  workoutExercisesExerciseIdFk,
} from "../../db/schema";
import { createRouter } from "../../shared/router";
import {
  exercise,
  exerciseInsert,
  exerciseParams,
  exerciseUpdate,
} from "./schemas";

export const exerciseRoutes = createRouter();

const error = z.object({ message: z.string() });

exerciseRoutes.openapi(
  createRoute({
    method: "get",
    path: "/",
    responses: {
      200: {
        description: "Exercises ordered by ID",
        content: { "application/json": { schema: z.array(exercise) } },
      },
    },
  }),
  async (c) => {
    const rows = await database.select().from(exercises).orderBy(exercises.id);
    return c.json(rows, 200);
  },
);

exerciseRoutes.openapi(
  createRoute({
    method: "post",
    path: "/",
    request: {
      body: {
        description: "Exercise name",
        content: { "application/json": { schema: exerciseInsert } },
        required: true,
      },
    },
    responses: {
      201: {
        description: "Created exercise",
        content: { "application/json": { schema: exercise } },
      },
      400: {
        description: "Invalid request",
        content: { "application/json": { schema: error } },
      },
    },
  }),
  async (c) => {
    const [row] = await database
      .insert(exercises)
      .values(c.req.valid("json"))
      .returning();
    if (!row) throw new Error("Insert returned no exercise");
    return c.json(row, 201);
  },
);

exerciseRoutes.openapi(
  createRoute({
    path: "/{id}",
    request: { params: exerciseParams },
    method: "get",
    responses: {
      200: {
        description: "Exercise",
        content: { "application/json": { schema: exercise } },
      },
      400: {
        description: "Invalid request",
        content: { "application/json": { schema: error } },
      },
      404: {
        description: "Exercise not found",
        content: { "application/json": { schema: error } },
      },
    },
  }),
  async (c) => {
    const { id } = c.req.valid("param");
    const [row] = await database
      .select()
      .from(exercises)
      .where(eq(exercises.id, id));
    return row
      ? c.json(row, 200)
      : c.json({ message: "Exercise not found" }, 404);
  },
);

exerciseRoutes.openapi(
  createRoute({
    path: "/{id}",
    method: "patch",
    request: {
      params: exerciseParams,
      body: {
        description: "Exercise name",
        content: { "application/json": { schema: exerciseUpdate } },
        required: true,
      },
    },
    responses: {
      200: {
        description: "Updated exercise",
        content: { "application/json": { schema: exercise } },
      },
      400: {
        description: "Invalid request",
        content: { "application/json": { schema: error } },
      },
      404: {
        description: "Exercise not found",
        content: { "application/json": { schema: error } },
      },
    },
  }),
  async (c) => {
    const { id } = c.req.valid("param");
    const [row] = await database
      .update(exercises)
      .set(c.req.valid("json"))
      .where(eq(exercises.id, id))
      .returning();
    return row
      ? c.json(row, 200)
      : c.json({ message: "Exercise not found" }, 404);
  },
);

exerciseRoutes.openapi(
  createRoute({
    path: "/{id}",
    request: { params: exerciseParams },
    method: "delete",
    responses: {
      200: {
        description: "Deleted exercise",
        content: { "application/json": { schema: exercise } },
      },
      204: { description: "Exercise did not exist" },
      400: {
        description: "Invalid request",
        content: { "application/json": { schema: error } },
      },
      409: {
        description: "Exercise is used by a routine or workout",
        content: { "application/json": { schema: error } },
      },
    },
  }),
  async (c) => {
    const { id } = c.req.valid("param");
    try {
      const [row] = await database
        .delete(exercises)
        .where(eq(exercises.id, id))
        .returning();
      return row ? c.json(row, 200) : c.body(null, 204);
    } catch (err) {
      if (isForeignKeyViolation(err, routineExercisesExerciseIdFk)) {
        return c.json({ message: "Exercise is used by a routine" }, 409);
      }
      if (isForeignKeyViolation(err, workoutExercisesExerciseIdFk)) {
        return c.json({ message: "Exercise is used by a workout" }, 409);
      }
      throw err;
    }
  },
);

import { createRoute, z } from "@hono/zod-openapi";
import { WorkoutNotFoundError } from "./errors";
import {
  createWorkout,
  deleteWorkout,
  getWorkout,
  listWorkouts,
  updateWorkout,
} from "./repository";
import { createRouter } from "../../shared/router";
import {
  workoutBody,
  workoutParams,
  workoutResponse,
  workoutSummaryResponse,
} from "./schemas";

export const workoutRoutes = createRouter();

const error = z.object({ message: z.string() });

workoutRoutes.openapi(
  createRoute({
    method: "get",
    path: "/",
    responses: {
      200: {
        description: "Workouts ordered by ID",
        content: { "application/json": { schema: z.array(workoutResponse) } },
      },
    },
  }),
  async (c) => {
    const rows = await listWorkouts();
    return c.json(rows, 200);
  },
);

workoutRoutes.openapi(
  createRoute({
    method: "post",
    path: "/",
    request: {
      body: {
        description: "Workout with exercises and sets in array order",
        content: { "application/json": { schema: workoutBody } },
        required: true,
      },
    },
    responses: {
      201: {
        description: "Created workout",
        content: { "application/json": { schema: workoutResponse } },
      },
      400: {
        description: "Invalid request",
        content: { "application/json": { schema: error } },
      },
    },
  }),
  async (c) => {
    const row = await createWorkout(c.req.valid("json"));
    return c.json(row, 201);
  },
);

workoutRoutes.openapi(
  createRoute({
    path: "/{id}",
    request: { params: workoutParams },
    method: "get",
    responses: {
      200: {
        description: "Workout",
        content: { "application/json": { schema: workoutResponse } },
      },
      400: {
        description: "Invalid request",
        content: { "application/json": { schema: error } },
      },
      404: {
        description: "Workout not found",
        content: { "application/json": { schema: error } },
      },
    },
  }),
  async (c) => {
    const { id } = c.req.valid("param");
    return c.json(await getWorkout(id), 200);
  },
);

workoutRoutes.openapi(
  createRoute({
    path: "/{id}",
    method: "put",
    request: {
      params: workoutParams,
      body: {
        description: "Complete workout in exercise and set order",
        content: { "application/json": { schema: workoutBody } },
        required: true,
      },
    },
    responses: {
      200: {
        description: "Replaced workout",
        content: { "application/json": { schema: workoutResponse } },
      },
      400: {
        description: "Invalid request",
        content: { "application/json": { schema: error } },
      },
      404: {
        description: "Workout not found",
        content: { "application/json": { schema: error } },
      },
    },
  }),
  async (c) => {
    const row = await updateWorkout(
      c.req.valid("param").id,
      c.req.valid("json"),
    );
    return c.json(row, 200);
  },
);

workoutRoutes.openapi(
  createRoute({
    path: "/{id}",
    request: { params: workoutParams },
    method: "delete",
    responses: {
      200: {
        description: "Deleted workout",
        content: { "application/json": { schema: workoutSummaryResponse } },
      },
      204: { description: "Workout did not exist" },
      400: {
        description: "Invalid request",
        content: { "application/json": { schema: error } },
      },
    },
  }),
  async (c) => {
    const { id } = c.req.valid("param");
    try {
      return c.json(await deleteWorkout(id), 200);
    } catch (err) {
      if (err instanceof WorkoutNotFoundError) return c.body(null, 204);
      throw err;
    }
  },
);

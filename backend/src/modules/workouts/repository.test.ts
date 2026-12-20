import { EventEmitter } from "node:events";
import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { DatabaseError } from "pg";
import { database } from "../../db/database";
import { workoutExercisesExerciseIdFk } from "../../db/schema";
import { InvalidExerciseReferenceError } from "./errors";
import { upsertWorkout } from "./repository";
import {
  workoutUpdateBody,
  workoutParams,
  type WorkoutInsert,
} from "./schemas";

afterEach(() => mock.restore());

const id = crypto.randomUUID();
const input: WorkoutInsert = {
  routineId: null,
  name: "Push",
  startedAt: new Date("2026-01-01T10:00:00Z"),
  finishedAt: new Date("2026-01-01T11:00:00Z"),
  exercises: [
    {
      exerciseId: 7,
      name: "Press",
      sets: [
        { type: "normal", weight: 10.5, repetitions: 8 },
        { type: "normal", weight: 12, repetitions: 6 },
      ],
    },
    { exerciseId: 3, name: "Fly", sets: [] },
  ],
};

function transaction(mode: "success" | "invalid") {
  const query = mock(
    async (config: string | { text: string }, params?: unknown[]) => {
      const sql = typeof config === "string" ? config : config.text;
      if (
        mode === "invalid" &&
        sql.startsWith('insert into "workout_exercises"')
      ) {
        const cause = new DatabaseError("missing exercise", 0, "error");
        cause.code = "23503";
        cause.constraint = workoutExercisesExerciseIdFk;
        throw cause;
      }
      const row = [
        id,
        null,
        input.name,
        input.startedAt.toISOString(),
        input.finishedAt.toISOString(),
      ];
      if (sql.startsWith("select"))
        return { rows: [[...row, input.exercises]] };
      return { rows: [] };
    },
  );
  const client = Object.assign(new EventEmitter(), { query, release: mock() });
  spyOn(database.$client, "connect").mockImplementation(
    (async () => client) as unknown as typeof database.$client.connect,
  );
  return query;
}

test("creates ordered workout exercises and sets in one transaction", async () => {
  const query = transaction("success");
  expect(await upsertWorkout(id, input)).toEqual({ ...input, id });
  expect(query.mock.calls[1]?.[1]?.[0]).toBe(id);
  expect(query.mock.calls[3]?.[1]).toEqual([
    id,
    0,
    7,
    "Press",
    id,
    1,
    3,
    "Fly",
  ]);
  expect(query.mock.calls[4]?.[1]).toEqual([
    id,
    7,
    0,
    "normal",
    "10.5",
    8,
    id,
    7,
    1,
    "normal",
    "12",
    6,
  ]);
  expect(JSON.stringify(query.mock.calls.at(-1))).toContain("commit");
});

test("rolls back replacement when an exercise is missing", async () => {
  const query = transaction("invalid");
  await expect(upsertWorkout(id, input)).rejects.toBeInstanceOf(
    InvalidExerciseReferenceError,
  );
  expect(JSON.stringify(query.mock.calls[2])).toContain("delete from");
  expect(JSON.stringify(query.mock.calls.at(-1))).toContain("rollback");
});

test("PUT upserts by URL UUID before replacing exercises", async () => {
  const query = transaction("success");
  expect(await upsertWorkout(id, input)).toEqual({
    ...input,
    id,
  });
  const [config, params] = query.mock.calls[1]!;
  const sql = typeof config === "string" ? config : config.text;
  expect(sql).toStartWith('insert into "workouts"');
  expect(sql).toMatch(/on conflict\s*\("id"\) do update set/);
  expect(params?.[0]).toBe(id);
  expect(JSON.stringify(query.mock.calls[2])).toContain("delete from");
  expect(JSON.stringify(query.mock.calls.at(-1))).toContain("commit");
});

test("PUT accepts the UUID only in the URL", () => {
  const body = {
    name: input.name,
    routineId: null,
    startedAt: input.startedAt.toISOString(),
    finishedAt: input.finishedAt.toISOString(),
  };
  expect(workoutParams.parse({ id }).id).toBe(id);
  expect(workoutParams.safeParse({ id: "1" }).success).toBe(false);
  expect(workoutUpdateBody.safeParse({ ...body, id }).success).toBe(false);
  expect(workoutUpdateBody.safeParse(body).success).toBe(true);
});

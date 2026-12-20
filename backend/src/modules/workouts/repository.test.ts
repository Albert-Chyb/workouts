import { EventEmitter } from "node:events";
import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { DatabaseError } from "pg";
import { database } from "../../db/database";
import { workoutExercisesExerciseIdFk } from "../../db/schema";
import { InvalidExerciseReferenceError, WorkoutNotFoundError } from "./errors";
import { createWorkout, updateWorkout } from "./repository";
import type { WorkoutInsert } from "./schemas";

afterEach(() => mock.restore());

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

function transaction(mode: "success" | "missing" | "invalid") {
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
        1,
        null,
        input.name,
        input.startedAt.toISOString(),
        input.finishedAt.toISOString(),
      ];
      if (sql.includes("returning"))
        return { rows: mode === "missing" ? [] : [row] };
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
  expect(await createWorkout(input)).toEqual({ id: 1, ...input });
  expect(query.mock.calls[2]?.[1]).toEqual([1, 0, 7, "Press", 1, 1, 3, "Fly"]);
  expect(query.mock.calls[3]?.[1]).toEqual([
    1,
    7,
    0,
    "normal",
    "10.5",
    8,
    1,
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
  await expect(updateWorkout(1, input)).rejects.toBeInstanceOf(
    InvalidExerciseReferenceError,
  );
  expect(JSON.stringify(query.mock.calls[2])).toContain("delete from");
  expect(JSON.stringify(query.mock.calls.at(-1))).toContain("rollback");
});

test("stops before replacing exercises for a missing workout", async () => {
  const query = transaction("missing");
  await expect(updateWorkout(1, input)).rejects.toBeInstanceOf(
    WorkoutNotFoundError,
  );
  expect(query.mock.calls).toHaveLength(3);
});

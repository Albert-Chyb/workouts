import { EventEmitter } from "node:events";
import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { DatabaseError } from "pg";
import app from "../../../index";
import { RoutineWriteError } from "./errors";
import { createRoutine } from "./repository";
import { database } from "../../db/database";
import { routineExercisesExerciseIdFk } from "../../db/schema";

afterEach(() => mock.restore());

function write(path: string, method: string, body: unknown) {
  return app.request(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

test("documents collection and item routes", async () => {
  const doc = (await (await app.request("/openapi.json")).json()) as {
    paths: Record<"/routines" | "/routines/{id}", object>;
  };
  expect(Object.keys(doc.paths["/routines"]).sort()).toEqual(["get", "post"]);
  expect(Object.keys(doc.paths["/routines/{id}"]).sort()).toEqual([
    "delete",
    "get",
    "put",
  ]);
});

test("rejects invalid names, extra fields and invalid IDs", async () => {
  for (const body of [
    {},
    { name: " " },
    { name: "x".repeat(81) },
    { name: "Push", id: 1 },
  ]) {
    for (const response of [
      await write("/routines", "POST", body),
      await write("/routines/1", "PUT", { ...body, exercises: [] }),
    ]) {
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ message: expect.any(String) });
    }
  }
  for (const id of ["0", "-1", "1.5", "2147483648"]) {
    const response = await app.request("/routines/" + id);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ message: expect.any(String) });
  }
});

const input = {
  name: " Push ",
  exercises: [
    {
      exerciseId: 7,
      sets: [
        { type: "warmup", weight: 10.5, repetitions: 5 },
        { type: "normal" },
      ],
    },
    { exerciseId: 2, sets: [] },
  ],
};
const saved = {
  id: 1,
  name: "Push",
  exercises: [
    {
      exerciseId: 7,
      sets: [
        { type: "warmup", weight: "10.50", repetitions: 5 },
        { type: "normal", weight: null, repetitions: null },
      ],
    },
    { exerciseId: 2, sets: [] },
  ],
};

test("rejects missing sets, duplicate exercises and invalid sets", async () => {
  for (const exercises of [
    [{ exerciseId: 7 }],
    [input.exercises[0], input.exercises[0]],
    ...[
      { type: "unknown" },
      { type: "normal", weight: -1 },
      { type: "normal", weight: "10.5" },
      { type: "normal", repetitions: 0 },
    ].map((set) => [{ exerciseId: 7, sets: [set] }]),
  ]) {
    expect(
      (await write("/routines/1", "PUT", { name: "Push", exercises })).status,
    ).toBe(400);
  }
});

function mockTransaction(
  options: { missing?: boolean; conflict?: boolean; empty?: boolean } = {},
) {
  const query = mock(
    async (config: string | { text: string }, _params?: unknown[]) => {
      const sql = typeof config === "string" ? config : config.text;
      if (
        sql.startsWith('insert into "routine_exercises"') &&
        options.conflict
      ) {
        const cause = new DatabaseError("missing exercise", 0, "error");
        cause.code = "23503";
        cause.constraint = routineExercisesExerciseIdFk;
        throw cause;
      }
      if (sql.includes("returning"))
        return { rows: options.missing ? [] : [[1, "Push"]] };
      if (sql.startsWith("select"))
        return { rows: [[1, "Push", options.empty ? [] : saved.exercises]] };
      return { rows: [] };
    },
  );
  const client = Object.assign(new EventEmitter(), { query, release: mock() });
  spyOn(database.$client, "connect").mockImplementation(
    (async () => client) as unknown as typeof database.$client.connect,
  );
  return query;
}

for (const method of ["POST", "PUT"]) {
  test(
    method + " writes ordered exercises and sets in one transaction",
    async () => {
      const query = mockTransaction();
      const response = await write(
        method === "POST" ? "/routines" : "/routines/1",
        method,
        input,
      );
      expect(response.status).toBe(method === "POST" ? 201 : 200);
      expect(await response.json()).toEqual(saved);
      const calls = query.mock.calls.map(([config, params]) => ({
        sql: typeof config === "string" ? config : config.text,
        params,
      }));
      expect(calls.map((c) => c.sql.split(" ")[0])).toEqual([
        "begin",
        ...(method === "POST" ? ["insert"] : ["update", "delete"]),
        "insert",
        "insert",
        "select",
        "commit",
      ]);
      expect(
        calls.find((c) => c.sql.startsWith('insert into "routine_exercises"'))
          ?.params,
      ).toEqual([1, 0, 7, 1, 1, 2]);
      expect(
        calls.find((c) =>
          c.sql.startsWith('insert into "routine_exercise_sets"'),
        )?.params,
      ).toEqual([1, 7, 0, "warmup", "10.5", 5, 1, 7, 1, "normal"]);
    },
  );
}

test("PUT rolls back on missing exercise", async () => {
  const query = mockTransaction({ conflict: true });
  const response = await write("/routines/1", "PUT", input);
  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({
    message: "Invalid exercise reference",
  });
  expect(JSON.stringify(query.mock.calls.at(-1))).toContain("rollback");
});

test("PUT clears all exercises when omitted or empty", async () => {
  mockTransaction({ empty: true });
  for (const body of [{ name: "Push" }, { name: "Push", exercises: [] }]) {
    const response = await write("/routines/1", "PUT", body);
    expect(await response.json()).toEqual({
      id: 1,
      name: "Push",
      exercises: [],
    });
  }
});

test("a missing insert result raises a write error and rolls back", async () => {
  const query = mockTransaction({ missing: true });
  await expect(
    createRoutine({ name: "Push", exercises: [] }),
  ).rejects.toBeInstanceOf(RoutineWriteError);
  expect(JSON.stringify(query.mock.calls.at(-1))).toContain("rollback");
});

test("PUT does not create missing routines", async () => {
  const query = mockTransaction({ missing: true });
  expect((await write("/routines/1", "PUT", input)).status).toBe(404);
  expect(query.mock.calls.length).toBe(3);
});

test("lists routines and looks up a routine by ID", async () => {
  const rows = [[1, "Push", saved.exercises]];
  spyOn(database.$client, "query")
    .mockResolvedValueOnce({ rows } as never)
    .mockResolvedValueOnce({ rows } as never)
    .mockResolvedValueOnce({ rows: [] } as never);
  expect(await (await app.request("/routines")).json()).toEqual([saved]);
  expect(await (await app.request("/routines/1")).json()).toEqual(saved);
  expect((await app.request("/routines/2")).status).toBe(404);
});

test("handles successful and missing deletes", async () => {
  const returning = mock()
    .mockResolvedValueOnce([{ id: 1, name: "Push" }])
    .mockResolvedValueOnce([]);
  spyOn(database, "delete").mockReturnValue({
    where: () => ({ returning }),
  } as unknown as ReturnType<typeof database.delete>);
  const remove = () => app.request("/routines/1", { method: "DELETE" });
  const deleted = await remove();
  expect(deleted.status).toBe(200);
  expect(await deleted.json()).toEqual({ id: 1, name: "Push" });

  const missing = await remove();
  expect(missing.status).toBe(204);
  expect(missing.body).toBeNull();
});

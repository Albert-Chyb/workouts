import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { DrizzleQueryError } from "drizzle-orm";
import { DatabaseError } from "pg";
import app from "../../../index";
import { database } from "../../db/database";
import {
  routineExercisesExerciseIdFk,
  workoutExercisesExerciseIdFk,
} from "../../db/schema";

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
    paths: Record<"/exercises" | "/exercises/{id}", object>;
  };
  expect(Object.keys(doc.paths["/exercises"]).sort()).toEqual(["get", "post"]);
  expect(Object.keys(doc.paths["/exercises/{id}"]).sort()).toEqual([
    "delete",
    "get",
    "patch",
  ]);
});

test("rejects invalid names, extra fields and invalid IDs", async () => {
  for (const body of [
    {},
    { name: " " },
    { name: "x".repeat(81) },
    { name: "Row", id: 1 },
  ]) {
    for (const response of [
      await write("/exercises", "POST", body),
      await write("/exercises/1", "PATCH", body),
    ]) {
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ message: expect.any(String) });
    }
  }
  for (const id of ["0", "-1", "1.5", "2147483648"]) {
    const response = await app.request("/exercises/" + id);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ message: expect.any(String) });
  }
});

test("creates an exercise with a trimmed name", async () => {
  const values = mock((input: { name: string }) => ({
    returning: async () => [{ id: 1, ...input }],
  }));
  spyOn(database, "insert").mockReturnValue({ values } as unknown as ReturnType<
    typeof database.insert
  >);
  const response = await write("/exercises", "POST", { name: " Row " });
  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({ id: 1, name: "Row" });
});

test("handles successful, missing and referenced deletes", async () => {
  const returning = mock()
    .mockResolvedValueOnce([{ id: 1, name: "Row" }])
    .mockResolvedValueOnce([]);
  spyOn(database, "delete").mockReturnValue({
    where: () => ({ returning }),
  } as unknown as ReturnType<typeof database.delete>);
  const remove = () => app.request("/exercises/1", { method: "DELETE" });
  const deleted = await remove();
  expect(deleted.status).toBe(200);
  expect(await deleted.json()).toEqual({ id: 1, name: "Row" });

  const missing = await remove();
  expect(missing.status).toBe(204);
  expect(missing.body).toBeNull();

  for (const [constraint, message] of [
    [routineExercisesExerciseIdFk, "Exercise is used by a routine"],
    [workoutExercisesExerciseIdFk, "Exercise is used by a workout"],
  ] as const) {
    const cause = new DatabaseError("referenced", 0, "error");
    cause.code = "23503";
    cause.constraint = constraint;
    returning.mockRejectedValueOnce(new DrizzleQueryError("delete", [], cause));
    const response = await remove();
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ message });
  }
});

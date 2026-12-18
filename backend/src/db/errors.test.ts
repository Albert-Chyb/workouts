import { expect, test } from "bun:test";
import { DrizzleQueryError } from "drizzle-orm";
import { DatabaseError } from "pg";
import {
  isForeignKeyViolation,
  isRestrictViolation,
  isUniqueViolation,
  isCheckViolation,
} from "./errors";

const violations = [
  ["23503", isForeignKeyViolation],
  ["23001", isRestrictViolation],
  ["23505", isUniqueViolation],
  ["23514", isCheckViolation],
] as const;

for (const [code, matches] of violations) {
  test(`matches SQLSTATE ${code} and the exact constraint name`, () => {
    const cause = new DatabaseError("failed", 0, "error");
    cause.code = code;
    cause.constraint = "example";
    const wrapped = new DrizzleQueryError("query", [], cause);
    expect(matches(cause, "example")).toBe(true);
    expect(matches(wrapped, "other")).toBe(false);
    expect(matches(null, "example")).toBe(false);
    expect(matches({ code, constraint: "example" }, "example")).toBe(false);
    for (const [other, check] of violations) {
      expect(check(wrapped, "example")).toBe(other === code);
    }
  });
}

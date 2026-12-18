import { DrizzleQueryError } from "drizzle-orm";
import { DatabaseError } from "pg";

function getDatabaseError(error: unknown): DatabaseError | undefined {
  let cause = error;
  if (error instanceof DrizzleQueryError) {
    cause = error.cause;
  }
  if (cause instanceof DatabaseError) {
    return cause;
  }
  return undefined;
}

function isConstraintViolation(
  error: unknown,
  constraintName: string,
  sqlState: string,
): boolean {
  const cause = getDatabaseError(error);
  if (!cause || cause.code !== sqlState) {
    return false;
  }

  return cause.constraint === constraintName;
}

export function isForeignKeyViolation(
  error: unknown,
  constraintName: string,
): boolean {
  return isConstraintViolation(error, constraintName, "23503");
}

export function isRestrictViolation(
  error: unknown,
  constraintName: string,
): boolean {
  return isConstraintViolation(error, constraintName, "23001");
}

export function isUniqueViolation(
  error: unknown,
  constraintName: string,
): boolean {
  return isConstraintViolation(error, constraintName, "23505");
}

export function isCheckViolation(
  error: unknown,
  constraintName: string,
): boolean {
  return isConstraintViolation(error, constraintName, "23514");
}

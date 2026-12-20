import { BadRequestError, NotFoundError } from "../../shared/errors";

export class InvalidExerciseReferenceError extends BadRequestError {
  constructor(cause: unknown) {
    super("Invalid exercise reference", { cause });
    this.name = "InvalidExerciseReferenceError";
  }
}

export class RoutineNotFoundError extends NotFoundError {
  constructor(readonly id: number) {
    super("Routine not found");
    this.name = "RoutineNotFoundError";
  }
}

export class RoutineWriteError extends Error {
  override name = "RoutineWriteError";
}

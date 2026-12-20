import { BadRequestError, NotFoundError } from "../../shared/errors";

export class InvalidExerciseReferenceError extends BadRequestError {
  constructor(cause: unknown) {
    super("Invalid exercise reference", { cause });
    this.name = "InvalidExerciseReferenceError";
  }
}

export class WorkoutNotFoundError extends NotFoundError {
  constructor(readonly id: string) {
    super("Workout not found");
    this.name = "WorkoutNotFoundError";
  }
}

export class WorkoutWriteError extends Error {
  override name = "WorkoutWriteError";
}

export class InvalidRoutineReferenceError extends BadRequestError {
  constructor(cause: unknown) {
    super("Invalid routine reference", { cause });
    this.name = "InvalidRoutineReferenceError";
  }
}

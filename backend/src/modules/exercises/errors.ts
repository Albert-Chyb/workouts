import { ConflictError, NotFoundError } from "../../shared/errors";

export class ExerciseNotFoundError extends NotFoundError {
  constructor() {
    super("Exercise not found");
  }
}

export class ExerciseInUseError extends ConflictError {
  constructor(by: "routine" | "workout", cause: unknown) {
    super(`Exercise is used by a ${by}`, { cause });
  }
}

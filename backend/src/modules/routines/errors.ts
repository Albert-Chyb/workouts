export class RoutineExerciseNotFoundError extends Error {
  constructor(cause: unknown) {
    super("Exercise not found", { cause });
    this.name = "RoutineExerciseNotFoundError";
  }
}

export class RoutineNotFoundError extends Error {
  constructor(readonly id: number) {
    super("Routine not found");
    this.name = "RoutineNotFoundError";
  }
}

export class RoutineWriteError extends Error {
  override name = "RoutineWriteError";
}

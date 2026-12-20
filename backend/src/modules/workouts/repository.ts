import { eq } from "drizzle-orm";
import { database, type Transaction } from "../../db/database";
import { isForeignKeyViolation } from "../../db/errors";
import {
  workouts,
  workoutsRoutineIdFk,
  workoutExercises,
  workoutExercisesExerciseIdFk,
  workoutExerciseSets,
} from "../../db/schema";
import {
  InvalidExerciseReferenceError,
  InvalidRoutineReferenceError,
  WorkoutNotFoundError,
  WorkoutWriteError,
} from "./errors";
import {
  type Workout,
  type WorkoutInsert,
  workoutSetPublicFields,
  workoutExercisePublicFields,
  type WorkoutSummary,
  type WorkoutExerciseInsert,
} from "./schemas";

const relations = {
  exercises: {
    columns: workoutExercisePublicFields,
    orderBy: { position: "asc" },
    with: {
      sets: {
        columns: workoutSetPublicFields,
        orderBy: { position: "asc" },
      },
    },
  },
} as const;

export function listWorkouts(): Promise<Workout[]> {
  return database.query.workouts.findMany({
    with: relations,
    orderBy: { id: "asc" },
  });
}

export async function getWorkout(id: number): Promise<Workout> {
  const row = await database.query.workouts.findFirst({
    where: { id },
    with: relations,
  });
  if (!row) throw new WorkoutNotFoundError(id);
  return row;
}

export function createWorkout(workout: WorkoutInsert): Promise<Workout> {
  const { name, routineId, startedAt, finishedAt, exercises } = workout;
  return writeWorkout(async (tx) => {
    const [row] = await tx
      .insert(workouts)
      .values({ name, routineId, startedAt, finishedAt })
      .returning();
    if (!row) throw new WorkoutWriteError("Insert returned no workout");
    await insertExercises(tx, row.id, exercises);
    await insertExerciseSets(tx, row.id, exercises);
    return readSavedWorkout(tx, row.id);
  });
}

export function updateWorkout(
  id: number,
  workout: WorkoutInsert,
): Promise<Workout> {
  const { name, routineId, startedAt, finishedAt, exercises } = workout;
  return writeWorkout(async (tx) => {
    const [row] = await tx
      .update(workouts)
      .set({ name, routineId, startedAt, finishedAt })
      .where(eq(workouts.id, id))
      .returning();
    if (!row) throw new WorkoutNotFoundError(id);
    await tx.delete(workoutExercises).where(eq(workoutExercises.workoutId, id));
    await insertExercises(tx, id, exercises);
    await insertExerciseSets(tx, id, exercises);
    return readSavedWorkout(tx, id);
  });
}

export async function deleteWorkout(id: number): Promise<WorkoutSummary> {
  const [row] = await database
    .delete(workouts)
    .where(eq(workouts.id, id))
    .returning();
  if (!row) throw new WorkoutNotFoundError(id);
  return row;
}

async function insertExercises(
  tx: Transaction,
  workoutId: number,
  exercises: WorkoutExerciseInsert[],
): Promise<void> {
  if (exercises.length === 0) return;
  try {
    await tx.insert(workoutExercises).values(
      exercises.map(({ exerciseId, name }, position) => ({
        workoutId,
        exerciseId,
        name,
        position,
      })),
    );
  } catch (err) {
    if (isForeignKeyViolation(err, workoutExercisesExerciseIdFk)) {
      throw new InvalidExerciseReferenceError(err);
    }
    throw err;
  }
}

async function insertExerciseSets(
  tx: Transaction,
  workoutId: number,
  exercises: WorkoutExerciseInsert[],
): Promise<void> {
  const sets = exercises.flatMap(({ exerciseId, sets }) =>
    sets.map((set, position) => ({
      ...set,
      workoutId,
      exerciseId,
      position,
    })),
  );
  if (sets.length > 0) await tx.insert(workoutExerciseSets).values(sets);
}

async function readSavedWorkout(tx: Transaction, id: number): Promise<Workout> {
  const result = await tx.query.workouts.findFirst({
    where: { id },
    with: relations,
  });
  if (!result) throw new WorkoutWriteError("Saved workout could not be read");
  return result;
}

async function writeWorkout(
  save: (tx: Transaction) => Promise<Workout>,
): Promise<Workout> {
  try {
    return await database.transaction(save);
  } catch (err) {
    if (isForeignKeyViolation(err, workoutsRoutineIdFk)) {
      throw new InvalidRoutineReferenceError(err);
    }
    throw err;
  }
}

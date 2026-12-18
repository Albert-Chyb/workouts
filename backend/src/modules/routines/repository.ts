import { eq } from "drizzle-orm";
import { database, type Transaction } from "../../db/database";
import { isForeignKeyViolation } from "../../db/errors";
import {
  routines,
  routineExercises,
  routineExercisesExerciseIdFk,
  routineExerciseSets,
} from "../../db/schema";
import {
  RoutineExerciseNotFoundError,
  RoutineNotFoundError,
  RoutineWriteError,
} from "./errors";
import { routineSetPublicFields } from "./set.schemas.ts";
import { routineExercisePublicFields } from "./exercise.schemas.ts";
import {
  type Routine,
  type RoutineInsert,
  routinePublicFields,
} from "./routine.schemas.ts";

const relations = {
  columns: routinePublicFields,
  exercises: {
    columns: routineExercisePublicFields,
    orderBy: { position: "asc" },
    with: {
      sets: {
        columns: routineSetPublicFields,
        orderBy: { position: "asc" },
      },
    },
  },
} as const;

export function listRoutines(): Promise<Routine[]> {
  return database.query.routines.findMany({
    with: relations,
    orderBy: { id: "asc" },
  });
}

export async function getRoutine(id: number): Promise<Routine> {
  const row = await database.query.routines.findFirst({
    where: { id },
    with: relations,
  });
  if (!row) throw new RoutineNotFoundError(id);
  return row;
}

export function createRoutine(routine: RoutineInsert): Promise<Routine> {
  const { name, exercises } = routine;
  return database.transaction(async (tx) => {
    const [row] = await tx.insert(routines).values({ name }).returning();
    if (!row) throw new RoutineWriteError("Insert returned no routine");
    await insertExercises(tx, row.id, exercises);
    await insertExerciseSets(tx, row.id, exercises);
    return readSavedRoutine(tx, row.id);
  });
}

export function updateRoutine(
  id: number,
  routine: RoutineInsert,
): Promise<Routine> {
  const { name, exercises } = routine;
  return database.transaction(async (tx) => {
    const [row] = await tx
      .update(routines)
      .set({ name })
      .where(eq(routines.id, id))
      .returning();
    if (!row) throw new RoutineNotFoundError(id);
    await tx.delete(routineExercises).where(eq(routineExercises.routineId, id));
    await insertExercises(tx, id, exercises);
    await insertExerciseSets(tx, id, exercises);
    return readSavedRoutine(tx, id);
  });
}

export async function deleteRoutine(
  id: number,
): Promise<Pick<Routine, "id" | "name">> {
  const [row] = await database
    .delete(routines)
    .where(eq(routines.id, id))
    .returning();
  if (!row) throw new RoutineNotFoundError(id);
  return row;
}

async function insertExercises(
  tx: Transaction,
  routineId: number,
  exercises: RoutineInsert["exercises"],
): Promise<void> {
  if (exercises.length === 0) return;
  try {
    await tx.insert(routineExercises).values(
      exercises.map(({ exerciseId }, position) => ({
        routineId,
        exerciseId,
        position,
      })),
    );
  } catch (err) {
    if (isForeignKeyViolation(err, routineExercisesExerciseIdFk)) {
      throw new RoutineExerciseNotFoundError(err);
    }
    throw err;
  }
}

async function insertExerciseSets(
  tx: Transaction,
  routineId: number,
  exercises: RoutineInsert["exercises"],
): Promise<void> {
  const sets = exercises.flatMap(({ exerciseId, sets }) =>
    sets.map((set, position) => ({
      ...set,
      routineId,
      exerciseId,
      position,
    })),
  );
  if (sets.length > 0) await tx.insert(routineExerciseSets).values(sets);
}

async function readSavedRoutine(tx: Transaction, id: number): Promise<Routine> {
  const result = await tx.query.routines.findFirst({
    where: { id },
    with: relations,
  });
  if (!result) throw new RoutineWriteError("Saved routine could not be read");
  return result;
}

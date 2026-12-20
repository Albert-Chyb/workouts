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
  InvalidExerciseReferenceError,
  RoutineNotFoundError,
  RoutineWriteError,
} from "./errors";
import {
  type Routine,
  type RoutineInsert,
  routinePublicFields,
  routineSetPublicFields,
  routineExercisePublicFields,
  type RoutineSummary,
  type RoutineExerciseInsert,
} from "./schemas";

const relations = {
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

const routineSelection = { columns: routinePublicFields, with: relations };

export function listRoutines(): Promise<Routine[]> {
  return database.query.routines.findMany({
    ...routineSelection,
    orderBy: { id: "asc" },
  });
}

export async function getRoutine(id: number): Promise<Routine> {
  const row = await database.query.routines.findFirst({
    where: { id },
    ...routineSelection,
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

export async function deleteRoutine(id: number): Promise<RoutineSummary> {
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
  exercises: RoutineExerciseInsert[],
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
      throw new InvalidExerciseReferenceError(err);
    }
    throw err;
  }
}

async function insertExerciseSets(
  tx: Transaction,
  routineId: number,
  exercises: RoutineExerciseInsert[],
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
    ...routineSelection,
  });
  if (!result) throw new RoutineWriteError("Saved routine could not be read");
  return result;
}

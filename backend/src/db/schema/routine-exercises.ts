import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  integer,
  pgTable,
  primaryKey,
  unique,
} from "drizzle-orm/pg-core";
import { exercises } from "./exercises";
import { routines } from "./routines";

export const routineExercisesRoutineIdFk =
  "routine_exercises_routine_id_routines_id_fk";
export const routineExercisesExerciseIdFk =
  "routine_exercises_exercise_id_exercises_id_fk";

export const routineExercises = pgTable(
  "routine_exercises",
  {
    routineId: integer("routine_id").notNull(),
    position: integer().notNull(),
    exerciseId: integer("exercise_id").notNull(),
  },
  (table) => [
    foreignKey({
      name: routineExercisesRoutineIdFk,
      columns: [table.routineId],
      foreignColumns: [routines.id],
    }).onDelete("cascade"),
    foreignKey({
      name: routineExercisesExerciseIdFk,
      columns: [table.exerciseId],
      foreignColumns: [exercises.id],
    }),
    primaryKey({ columns: [table.routineId, table.exerciseId] }),
    unique().on(table.routineId, table.position),
    check(
      "routine_exercises_position_nonnegative",
      sql`${table.position} >= 0`,
    ),
  ],
);

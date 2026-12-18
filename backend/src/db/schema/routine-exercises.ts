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

export const routineExercisesExerciseIdFk =
  "routine_exercises_exercise_id_exercises_id_fk";

export const routineExercises = pgTable(
  "routine_exercises",
  {
    routineId: integer("routine_id")
      .notNull()
      .references(() => routines.id),
    position: integer().notNull(),
    exerciseId: integer("exercise_id").notNull(),
  },
  (table) => [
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

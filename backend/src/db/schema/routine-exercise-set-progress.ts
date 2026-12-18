import { sql } from "drizzle-orm";
import {
  check,
  integer,
  numeric,
  pgTable,
  primaryKey,
  smallint,
  timestamp,
} from "drizzle-orm/pg-core";
import { exercises } from "./exercises";
import { exerciseSetType } from "./routine-exercise-sets";
import { routines } from "./routines";

export const routineExerciseSetProgress = pgTable(
  "routine_exercise_set_progress",
  {
    routineId: integer("routine_id")
      .notNull()
      .references(() => routines.id, { onDelete: "cascade" }),
    exerciseId: integer("exercise_id")
      .notNull()
      .references(() => exercises.id, { onDelete: "cascade" }),
    setType: exerciseSetType("set_type").notNull(),
    setPosition: integer("set_position").notNull(),
    weight: numeric({ precision: 10, scale: 2 }).notNull(),
    repetitions: smallint().notNull(),
    workoutFinishedAt: timestamp("workout_finished_at", {
      withTimezone: true,
    }).notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.routineId, table.exerciseId, table.setType, table.setPosition],
    }),
    check(
      "routine_exercise_set_progress_position_nonnegative",
      sql`${table.setPosition} >= 0`,
    ),
    check(
      "routine_exercise_set_progress_repetitions_positive",
      sql`${table.repetitions} > 0`,
    ),
    check(
      "routine_exercise_set_progress_weight_nonnegative",
      sql`${table.weight} >= 0 and ${table.weight} <> 'NaN'`,
    ),
  ],
);

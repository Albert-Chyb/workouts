import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  integer,
  numeric,
  pgTable,
  primaryKey,
  smallint,
} from "drizzle-orm/pg-core";
import { exerciseSetType } from "./routine-exercise-sets";
import { workoutExercises } from "./workout-exercises";

export const workoutExerciseSets = pgTable(
  "workout_exercise_sets",
  {
    workoutId: integer("workout_id").notNull(),
    exerciseId: integer("exercise_id").notNull(),
    position: integer().notNull(),
    type: exerciseSetType().notNull(),
    weight: numeric({ precision: 10, scale: 2, mode: "number" }).notNull(),
    repetitions: smallint().notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.workoutId, table.exerciseId, table.position],
    }),
    foreignKey({
      columns: [table.workoutId, table.exerciseId],
      foreignColumns: [workoutExercises.workoutId, workoutExercises.exerciseId],
    }).onDelete("cascade"),
    check(
      "workout_exercise_sets_position_nonnegative",
      sql`${table.position} >= 0`,
    ),
    check(
      "workout_exercise_sets_repetitions_positive",
      sql`${table.repetitions} > 0`,
    ),
    check(
      "workout_exercise_sets_weight_nonnegative",
      sql`${table.weight} >= 0 and ${table.weight} <> 'NaN'`,
    ),
  ],
);

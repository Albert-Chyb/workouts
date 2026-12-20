import { sql } from "drizzle-orm";
import {
  check,
  uuid,
  foreignKey,
  integer,
  numeric,
  pgTable,
  primaryKey,
  smallint,
} from "drizzle-orm/pg-core";
import { exerciseSetType } from "./routine-exercise-sets";
import { workoutExercises } from "./workout-exercises";

export const REPETITIONS_EXCLUSIVE_MIN = 0;
export const WEIGHT_MIN = 0;
export const WEIGHT_PRECISION = 10;
export const WEIGHT_SCALE = 2;

export const workoutExerciseSets = pgTable(
  "workout_exercise_sets",
  {
    workoutId: uuid("workout_id").notNull(),
    exerciseId: integer("exercise_id").notNull(),
    position: integer().notNull(),
    type: exerciseSetType().notNull(),
    weight: numeric({
      precision: WEIGHT_PRECISION,
      scale: WEIGHT_SCALE,
      mode: "number",
    }).notNull(),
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
      sql`${table.repetitions} > ${REPETITIONS_EXCLUSIVE_MIN}`,
    ),
    check(
      "workout_exercise_sets_weight_nonnegative",
      sql`${table.weight} >= ${WEIGHT_MIN} and ${table.weight} <> 'NaN'`,
    ),
  ],
);

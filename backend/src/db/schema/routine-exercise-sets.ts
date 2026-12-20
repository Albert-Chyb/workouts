import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
} from "drizzle-orm/pg-core";
import { routineExercises } from "./routine-exercises";

export const REPETITIONS_EXCLUSIVE_MIN = 0;
export const WEIGHT_MIN = 0;
export const WEIGHT_PRECISION = 10;
export const WEIGHT_SCALE = 2;

export const exerciseSetType = pgEnum("exercise_set_type", [
  "normal",
  "warmup",
]);

export const routineExerciseSets = pgTable(
  "routine_exercise_sets",
  {
    routineId: integer("routine_id").notNull(),
    exerciseId: integer("exercise_id").notNull(),
    position: integer().notNull(),
    type: exerciseSetType().notNull(),
    weight: numeric({
      precision: WEIGHT_PRECISION,
      scale: WEIGHT_SCALE,
      mode: "number",
    }),
    repetitions: smallint(),
  },
  (table) => [
    primaryKey({
      columns: [table.routineId, table.exerciseId, table.position],
    }),
    foreignKey({
      columns: [table.routineId, table.exerciseId],
      foreignColumns: [routineExercises.routineId, routineExercises.exerciseId],
    }).onDelete("cascade"),
    check(
      "routine_exercise_sets_position_nonnegative",
      sql`${table.position} >= 0`,
    ),
    check(
      "routine_exercise_sets_repetitions_positive",
      sql`${table.repetitions} > ${REPETITIONS_EXCLUSIVE_MIN}`,
    ),
    check(
      "routine_exercise_sets_weight_nonnegative",
      sql`${table.weight} >= ${WEIGHT_MIN} and ${table.weight} <> 'NaN'`,
    ),
  ],
);

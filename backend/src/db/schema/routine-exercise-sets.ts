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
    weight: numeric({ precision: 10, scale: 2, mode: "number" }),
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
      sql`${table.repetitions} > 0`,
    ),
    check(
      "routine_exercise_sets_weight_nonnegative",
      sql`${table.weight} >= 0 and ${table.weight} <> 'NaN'`,
    ),
  ],
);

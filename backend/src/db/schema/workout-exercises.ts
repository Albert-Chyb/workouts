import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  integer,
  pgTable,
  primaryKey,
  text,
  unique,
} from "drizzle-orm/pg-core";
import { exercises } from "./exercises";
import { workouts } from "./workouts";

export const workoutExercisesExerciseIdFk =
  "workout_exercises_exercise_id_exercises_id_fk";

export const workoutExercises = pgTable(
  "workout_exercises",
  {
    workoutId: integer("workout_id")
      .notNull()
      .references(() => workouts.id, { onDelete: "cascade" }),
    position: integer().notNull(),
    exerciseId: integer("exercise_id").notNull(),
    name: text().notNull(),
  },
  (table) => [
    foreignKey({
      name: workoutExercisesExerciseIdFk,
      columns: [table.exerciseId],
      foreignColumns: [exercises.id],
    }).onDelete("restrict"),
    primaryKey({ columns: [table.workoutId, table.exerciseId] }),
    unique().on(table.workoutId, table.position),
    check(
      "workout_exercises_position_nonnegative",
      sql`${table.position} >= 0`,
    ),
    check(
      "workout_exercises_name_length",
      sql`length(trim(${table.name})) between 1 and 80`,
    ),
  ],
);

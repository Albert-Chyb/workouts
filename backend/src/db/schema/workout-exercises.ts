import { sql } from "drizzle-orm";
import {
  check,
  uuid,
  foreignKey,
  integer,
  pgTable,
  primaryKey,
  text,
  unique,
} from "drizzle-orm/pg-core";
import { exercises } from "./exercises";
import { workouts } from "./workouts";

export const NAME_MIN_LENGTH = 1;
export const NAME_MAX_LENGTH = 80;

export const workoutExercisesExerciseIdFk =
  "workout_exercises_exercise_id_exercises_id_fk";

export const workoutExercises = pgTable(
  "workout_exercises",
  {
    workoutId: uuid("workout_id")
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
      sql`length(trim(${table.name})) between ${NAME_MIN_LENGTH} and ${NAME_MAX_LENGTH}`,
    ),
  ],
);

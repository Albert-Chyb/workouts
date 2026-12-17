import { sql } from "drizzle-orm";
import { check, integer, pgTable, primaryKey, unique } from "drizzle-orm/pg-core";
import { exercises } from "./exercises";
import { routines } from "./routines";

export const routineExercises = pgTable(
  "routine_exercises",
  {
    routineId: integer("routine_id")
      .notNull()
      .references(() => routines.id),
    position: integer().notNull(),
    exerciseId: integer("exercise_id")
      .notNull()
      .references(() => exercises.id),
  },
  (table) => [
    primaryKey({ columns: [table.routineId, table.exerciseId] }),
    unique().on(table.routineId, table.position),
    check("routine_exercises_position_nonnegative", sql`${table.position} >= 0`),
  ],
);

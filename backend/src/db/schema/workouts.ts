import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { routines } from "./routines";

export const NAME_MIN_LENGTH = 1;
export const NAME_MAX_LENGTH = 80;

export const workoutsRoutineIdFk = "workouts_routine_id_routines_id_fk";

export const workouts = pgTable(
  "workouts",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    routineId: integer("routine_id"),
    name: text().notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    finishedAt: timestamp("finished_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    foreignKey({
      name: workoutsRoutineIdFk,
      columns: [table.routineId],
      foreignColumns: [routines.id],
    }).onDelete("set null"),
    check(
      "workouts_name_length",
      sql`length(trim(${table.name})) between ${NAME_MIN_LENGTH} and ${NAME_MAX_LENGTH}`,
    ),
    check(
      "workouts_time_order",
      sql`${table.finishedAt} >= ${table.startedAt}`,
    ),
  ],
);

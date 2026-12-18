import { sql } from "drizzle-orm";
import {
  check,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { routines } from "./routines";

export const workouts = pgTable(
  "workouts",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    routineId: integer("routine_id").references(() => routines.id, {
      onDelete: "set null",
    }),
    name: text().notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    finishedAt: timestamp("finished_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    check(
      "workouts_name_length",
      sql`length(trim(${table.name})) between 1 and 80`,
    ),
    check("workouts_time_order", sql`${table.finishedAt} >= ${table.startedAt}`),
  ],
);

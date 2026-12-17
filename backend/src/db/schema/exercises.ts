import { sql } from "drizzle-orm";
import { check, integer, pgTable, text } from "drizzle-orm/pg-core";

export const exercises = pgTable(
  "exercises",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: text().notNull(),
  },
  (table) => [
    check(
      "exercises_name_length",
      sql`length(trim(${table.name})) between 1 and 80`,
    ),
  ],
);

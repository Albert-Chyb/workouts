import { sql } from "drizzle-orm";
import { check, integer, pgTable, text } from "drizzle-orm/pg-core";

export const routines = pgTable(
  "routines",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: text().notNull(),
  },
  (table) => [
    check(
      "routines_name_length",
      sql`length(trim(${table.name})) between 1 and 80`,
    ),
  ],
);

import { sql } from "drizzle-orm";
import { check, integer, pgTable, text } from "drizzle-orm/pg-core";

export const NAME_MIN_LENGTH = 1;
export const NAME_MAX_LENGTH = 80;

export const routines = pgTable(
  "routines",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: text().notNull(),
  },
  (table) => [
    check(
      "routines_name_length",
      sql`length(trim(${table.name})) between ${NAME_MIN_LENGTH} and ${NAME_MAX_LENGTH}`,
    ),
  ],
);

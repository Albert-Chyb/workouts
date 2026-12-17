import {drizzle} from "drizzle-orm/postgres";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL was not provided");

export const database = drizzle(databaseUrl);

export type Database = typeof database;
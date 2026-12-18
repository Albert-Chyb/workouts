import { drizzle } from "drizzle-orm/node-postgres";
import { relations } from "./relations";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL was not provided");

export const database = drizzle(databaseUrl, { relations });

export type Database = typeof database;
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

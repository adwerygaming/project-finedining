import 'dotenv/config';
import { drizzle } from "drizzle-orm/mysql2";

import * as relations from './schema/relations';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
    throw new Error("DATABASE_URL is not defined in the environment variables.");
}

export const db = drizzle(DATABASE_URL, { relations: relations.relations });

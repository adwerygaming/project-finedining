import 'dotenv/config';
import { drizzle } from "drizzle-orm/mysql2";

import * as auth from './schema/auth';
import * as fancy from './schema/fancy';
import * as relations from './schema/relations';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
    throw new Error("DATABASE_URL is not defined in the environment variables.");
}

const schema = {
    ...auth,
    ...fancy
};

export const db = drizzle(DATABASE_URL, { relations: relations.relations });

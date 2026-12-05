import {Pool} from "pg";
import {drizzle} from "drizzle-orm/node-postgres";
import * as schema from "./schema.ts";
import "dotenv/config";



const pool = new Pool({
    connectionString: String(process.env.database_url),
    ssl: false,
})


const db = drizzle(pool, { schema });


export default db;
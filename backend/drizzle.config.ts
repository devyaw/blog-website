import {defineConfig} from 'drizzle-kit';
import "dotenv/config";


export default defineConfig({
    schema: "./src/lib/database/schema.ts",
    out: "./drizzle",
    dialect: "postgresql",
    dbCredentials: {
      url: String(process.env.database_url),
    }
}); 
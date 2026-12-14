import { mkdirSync } from "fs";
import { dirname } from "path";
import { DataSource } from "typeorm";

// const database = process.env.DB_PATH || "./data/quiz.db";
// mkdirSync(dirname(database), { recursive: true });

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  username: process.env.DB_USERNAME || "postgres",
  password: process.env.DB_PASSWORD || "supersecret",
  database: process.env.DB_NAME || "postgres",
  synchronize: true,
  logging: true,
  entities: ["src/entities/**/*.{ts,js}"],
});

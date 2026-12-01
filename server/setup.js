import { readFile } from "node:fs/promises";
import { pool } from "./db.js";

try {
  await pool.query(await readFile(new URL("../database/schema.sql", import.meta.url), "utf8"));
  await pool.query(await readFile(new URL("../database/seed.sql", import.meta.url), "utf8"));
  console.log("Tablas y catálogo de Now Movie preparados.");
} finally {
  await pool.end();
}

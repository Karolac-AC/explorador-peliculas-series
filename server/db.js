import "dotenv/config";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error("Configura DATABASE_URL en el archivo .env.");
}

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
  max: 10,
});

export const movieColumns = `id, title, type, genre, image, synopsis, year,
  duration, seasons, trailer_id AS "trailerId", price_cents AS "priceCents"`;

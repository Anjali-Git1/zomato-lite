import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Add it to .env.local and try again.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

// Apply db/schema.sql one statement at a time.
const schema = await readFile(path.join(root, "db", "schema.sql"), "utf8");
const statements = schema
  .split(";")
  .map((statement) => statement.trim())
  .filter(Boolean);

for (const statement of statements) {
  await sql.query(statement);
}

// Seed Ludhiana Burrito and its first three reviews.
const restaurant = await sql.query(
  `INSERT INTO restaurants (name, cuisine, area)
   VALUES ($1, $2, $3)
   RETURNING id`,
  ["Ludhiana Burrito", "Indian", "Sector 32"],
);
const restaurantId = restaurant[0].id;

await sql.query(
  `INSERT INTO reviews (restaurant_id, rating, comment, created_at)
   VALUES
     ($1, 5, 'Paneer burrito is unreal', NOW() - INTERVAL '8 days'),
     ($1, 4, 'Good, but slow service', NOW() - INTERVAL '6 days'),
     ($1, 4, 'Solid. Would repeat.', NOW() - INTERVAL '2 days')`,
  [restaurantId],
);

const restaurants = await sql.query(
  "SELECT id, name, cuisine, area FROM restaurants ORDER BY id",
);
const reviews = await sql.query(
  `SELECT id, restaurant_id, rating, comment, created_at
   FROM reviews
   ORDER BY created_at DESC`,
);

console.log("restaurants");
console.table(restaurants);
console.log("reviews");
console.table(reviews);
console.log(
  "\nNotice what is not here: no average_rating column and no latest_review column.",
);

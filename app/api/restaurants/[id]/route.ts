import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

type ReviewRow = {
  id: number;
  rating: number;
  comment: string;
  created_at: string | Date;
};

function toReview(row: ReviewRow) {
  return {
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 404 },
    );
  }

  const restaurantId = Number(id);

  if (!Number.isSafeInteger(restaurantId)) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 404 },
    );
  }

  const restaurantRows = await sql`
    SELECT id, name, cuisine, area
    FROM restaurants
    WHERE id = ${restaurantId}
  `;

  if (restaurantRows.length === 0) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 404 },
    );
  }

  const restaurant = restaurantRows[0];

  // The answers are computed fresh on every request from the stored facts.
  const statsRows = await sql`
    SELECT
      AVG(rating) AS average_rating,
      COUNT(*)::int AS total_reviews
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
  `;
  const stats = statsRows[0];

  const latestRows = (await sql`
    SELECT id, rating, comment, created_at
    FROM reviews
    WHERE restaurant_id = ${restaurantId}
    ORDER BY created_at DESC, id DESC
    LIMIT 1
  `) as ReviewRow[];

  const latest = latestRows[0] ?? null;

  let olderRows: ReviewRow[] = [];
  if (latest !== null) {
    olderRows = (await sql`
      SELECT id, rating, comment, created_at
      FROM reviews
      WHERE restaurant_id = ${restaurantId}
        AND id <> ${latest.id}
      ORDER BY created_at DESC, id DESC
    `) as ReviewRow[];
  }

  // AVG(rating) comes back as a numeric string; round it to one decimal here
  // in the backend. When there are no reviews, AVG is NULL and COUNT is 0.
  const averageRating =
    stats.average_rating === null
      ? null
      : Math.round(Number(stats.average_rating) * 10) / 10;

  return NextResponse.json({
    name: restaurant.name,
    cuisine: restaurant.cuisine,
    area: restaurant.area,
    averageRating,
    totalReviews: Number(stats.total_reviews),
    latestReview: latest === null ? null : toReview(latest),
    reviews: olderRows.map(toReview),
  });
}

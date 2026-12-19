# Zomato Lite

A small reviews app for one restaurant: **Ludhiana Burrito** in Sector 32.
Two screens, two API endpoints, two database tables, and one live URL.

## What it does

- `/review/1` — pick 1 to 5 stars, write a comment, submit.
- `/restaurant/1` — see the restaurant, its average rating, the latest review and older reviews.

The database stores only facts (restaurants and individual reviews). The backend
computes `AVG(rating)`, `COUNT(*)`, and the newest review on every request. There is
no `average_rating` column and no `latest_review` column.

## Stack

- Next.js 15 (App Router, TypeScript)
- Tailwind CSS
- Neon Postgres via `@neondatabase/serverless`
- Raw SQL only
- Deployed on Vercel

## Run locally

You need Node 20 or newer, npm, and git.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env.local` file with your Neon connection string:

   ```bash
   DATABASE_URL=postgresql://your-neon-connection-string
   ```

3. Create the tables and seed Ludhiana Burrito with three reviews:

   ```bash
   npm run db:setup
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open <http://localhost:3000/restaurant/1> or <http://localhost:3000/review/1>.

## API

### `POST /api/reviews`

Request:

```json
{ "restaurantId": 1, "rating": 4, "comment": "Good, but slow service" }
```

The backend validates, in order:

1. `rating` is a whole number from 1 to 5.
2. `comment` is not empty after trimming whitespace.
3. `restaurantId` exists in the database.

On the first failure it returns HTTP 400 with `{ "error": "<plain English reason>" }`.
On success it returns HTTP 201:

```json
{ "success": true, "reviewId": 104 }
```

### `GET /api/restaurants/1`

Returns HTTP 404 if the restaurant does not exist. Otherwise:

```json
{
  "name": "Ludhiana Burrito",
  "cuisine": "Indian",
  "area": "Sector 32",
  "averageRating": 4.3,
  "totalReviews": 3,
  "latestReview": { "id": 103, "rating": 4, "comment": "...", "createdAt": "..." },
  "reviews": [ { "id": 102, "rating": 4, "comment": "...", "createdAt": "..." } ]
}
```

- `averageRating` is `AVG(rating)`, rounded to one decimal place in the backend.
- `totalReviews` is `COUNT(*)`.
- `latestReview` is the newest review by `created_at`.
- `reviews` contains every other review, newest first.
- When there are no reviews: `averageRating` is `null`, `totalReviews` is `0`,
  `latestReview` is `null`, and `reviews` is `[]`.

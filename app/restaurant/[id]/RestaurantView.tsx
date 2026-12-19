"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Stars } from "@/components/Stars";

type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

type RestaurantData = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatDate(value: string) {
  return dateFormatter.format(new Date(value));
}

export function RestaurantView({ restaurantId }: { restaurantId: string }) {
  const [data, setData] = useState<RestaurantData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadRestaurant() {
      try {
        const response = await fetch(`/api/restaurants/${restaurantId}`, {
          cache: "no-store",
        });
        const body = await response.json().catch(() => null);

        if (cancelled) return;

        if (!response.ok) {
          setError(body?.error ?? "Could not load this restaurant.");
          return;
        }

        setData(body as RestaurantData);
      } catch {
        if (!cancelled) {
          setError("Could not reach the server. Please refresh the page.");
        }
      }
    }

    loadRestaurant();

    return () => {
      cancelled = true;
    };
  }, [restaurantId]);

  if (error !== null) {
    return (
      <main className="mx-auto w-full max-w-[560px] px-6 py-14 sm:py-20">
        <p className="text-base text-muted">{error}</p>
      </main>
    );
  }

  if (data === null) {
    return (
      <main className="mx-auto w-full max-w-[560px] px-6 py-14 sm:py-20">
        <p className="text-sm text-muted">Loading restaurant...</p>
      </main>
    );
  }

  // The backend already rounded the average. This only prints it.
  const averageLabel =
    data.averageRating === null ? "—" : data.averageRating.toFixed(1);
  const reviewCountLabel = `${data.totalReviews} ${
    data.totalReviews === 1 ? "review" : "reviews"
  }`;

  return (
    <main className="mx-auto min-h-screen w-full max-w-[560px] px-6 py-14 sm:py-20">
      <header>
        <h1 className="font-display text-4xl leading-tight tracking-tight text-ink sm:text-5xl">
          {data.name}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {data.cuisine} · {data.area}
        </p>
        <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-surface">
          <Image
            src="/ludhiana-burrito.png"
            alt="A grilled burrito cut open to show spiced paneer, red onion and herbs."
            width={382}
            height={270}
            unoptimized
            sizes="(max-width: 608px) 100vw, 512px"
            className="h-auto w-full object-cover"
          />
        </div>
      </header>

      <section aria-label="Rating" className="mt-12 flex items-end gap-4">
        <p className="font-display text-[6rem] leading-[0.8] tracking-[-0.03em] text-ink sm:text-[7rem]">
          {averageLabel}
        </p>
        <div className="pb-1.5 sm:pb-2.5">
          {data.averageRating !== null && (
            <p className="text-sm text-muted">out of 5</p>
          )}
          <p className="mt-1 text-sm text-muted">{reviewCountLabel}</p>
        </div>
      </section>

      {data.latestReview === null ? (
        <section className="mt-12 rounded-2xl border border-line bg-surface px-6 py-10 text-center">
          <p className="font-display text-2xl text-ink">No reviews yet.</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Be the first to share what you thought of {data.name}.
          </p>
          <Link
            href={`/review/${restaurantId}`}
            className="mt-6 inline-flex w-full items-center justify-center rounded-[10px] bg-accent px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
          >
            Write the first review
          </Link>
        </section>
      ) : (
        <>
          <section className="mt-12" aria-labelledby="latest-review-heading">
            <h2
              id="latest-review-heading"
              className="text-xs font-medium uppercase tracking-[0.16em] text-accent"
            >
              Latest review
            </h2>
            <article className="mt-4 rounded-2xl border border-[#e6d7c3] bg-[#f3ecdf] px-6 py-6">
              <div className="flex items-center justify-between gap-4">
                <Stars rating={data.latestReview.rating} />
                <time
                  dateTime={data.latestReview.createdAt}
                  className="text-xs text-muted"
                >
                  {formatDate(data.latestReview.createdAt)}
                </time>
              </div>
              <p className="mt-4 text-lg leading-relaxed text-ink">
                {data.latestReview.comment}
              </p>
            </article>
          </section>

          {data.reviews.length > 0 && (
            <section className="mt-12" aria-labelledby="older-reviews-heading">
              <h2
                id="older-reviews-heading"
                className="text-xs font-medium uppercase tracking-[0.16em] text-muted"
              >
                Older reviews
              </h2>
              <ul className="mt-4 divide-y divide-line border-t border-line">
                {data.reviews.map((review) => (
                  <li key={review.id} className="py-6">
                    <div className="flex items-center justify-between gap-4">
                      <Stars rating={review.rating} />
                      <time
                        dateTime={review.createdAt}
                        className="text-xs text-muted"
                      >
                        {formatDate(review.createdAt)}
                      </time>
                    </div>
                    <p className="mt-3 text-base leading-relaxed text-ink">
                      {review.comment}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Link
            href={`/review/${restaurantId}`}
            className="mt-10 inline-flex w-full items-center justify-center rounded-[10px] bg-accent px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
          >
            Write a review
          </Link>
        </>
      )}
    </main>
  );
}

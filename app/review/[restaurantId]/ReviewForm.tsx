"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { StarIcon } from "@/components/StarIcon";

const STAR_VALUES = [1, 2, 3, 4, 5];

export function ReviewForm({ restaurantId }: { restaurantId: string }) {
  const router = useRouter();
  const [name, setName] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
          setLoadError(body?.error ?? "Could not load this restaurant.");
          return;
        }

        setName(body.name);
      } catch {
        if (!cancelled) {
          setLoadError("Could not reach the server. Please refresh the page.");
        }
      }
    }

    loadRestaurant();

    return () => {
      cancelled = true;
    };
  }, [restaurantId]);

  const previewRating = hoveredStar ?? rating ?? 0;
  const canSubmit =
    rating !== null && comment.trim().length > 0 && !submitting;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating === null) return;

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: Number(restaurantId),
          rating,
          comment,
        }),
      });

      if (response.ok) {
        router.push(`/restaurant/${restaurantId}`);
        return;
      }

      const body = await response.json().catch(() => null);
      setError(
        typeof body?.error === "string"
          ? body.error
          : "Could not submit the review.",
      );
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loadError) {
    return (
      <main className="mx-auto w-full max-w-[560px] px-6 py-14 sm:py-20">
        <p className="text-base text-muted">{loadError}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-[560px] px-6 py-14 sm:py-20">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
        Write a review
      </p>
      <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight text-ink sm:text-5xl">
        {name ?? "\u00A0"}
      </h1>

      <form onSubmit={handleSubmit} className="mt-10 space-y-8">
        <fieldset>
          <legend className="text-sm font-medium text-ink">Your rating</legend>
          <div
            className="mt-3 flex items-center gap-1.5"
            onMouseLeave={() => setHoveredStar(null)}
          >
            {STAR_VALUES.map((value) => {
              const isLit = value <= previewRating;
              const isSelected = rating === value;

              return (
                <button
                  key={value}
                  type="button"
                  aria-label={`${value} star${value === 1 ? "" : "s"}`}
                  aria-pressed={isSelected}
                  onClick={() => setRating(value)}
                  onMouseEnter={() => setHoveredStar(value)}
                  onFocus={() => setHoveredStar(value)}
                  onBlur={() => setHoveredStar(null)}
                  className={`rounded-md p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isLit
                      ? "text-accent"
                      : "text-[#d5cdc2] hover:text-accent"
                  }`}
                >
                  <StarIcon filled={isLit} className="h-9 w-9" />
                </button>
              );
            })}
          </div>
          <p className="mt-2 h-5 text-sm text-muted">
            {rating === null
              ? "Pick a rating from 1 to 5."
              : `${rating} of 5`}
          </p>
        </fieldset>

        <div>
          <label
            htmlFor="comment"
            className="block text-sm font-medium text-ink"
          >
            Your review
          </label>
          <textarea
            id="comment"
            name="comment"
            rows={5}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="What stood out?"
            className="mt-2 w-full resize-y rounded-xl border border-line bg-surface px-4 py-3 text-base leading-relaxed text-ink placeholder:text-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          />
        </div>

        {error !== null && (
          <p
            role="alert"
            className="rounded-lg border border-[#e8c9b5] bg-[#fbefe6] px-4 py-3 text-sm text-[#9a3412]"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex w-full items-center justify-center rounded-[10px] bg-accent px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:bg-line disabled:text-muted sm:w-auto"
        >
          {submitting ? "Submitting..." : "Submit"}
        </button>
      </form>
    </main>
  );
}

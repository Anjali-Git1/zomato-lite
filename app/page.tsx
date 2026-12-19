import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[560px] items-center px-6">
      <p className="text-base text-ink">
        Zomato Lite is running.{" "}
        <Link
          href="/restaurant/1"
          className="text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Visit Ludhiana Burrito
        </Link>
      </p>
    </main>
  );
}

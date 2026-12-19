export function StarIcon({
  filled,
  className = "h-5 w-5",
}: {
  filled: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinejoin="round"
    >
      <path d="M12 3.2l2.68 5.43 5.99.87-4.33 4.22 1.02 5.97L12 16.87l-5.36 2.82 1.02-5.97-4.33-4.22 5.99-.87L12 3.2z" />
    </svg>
  );
}

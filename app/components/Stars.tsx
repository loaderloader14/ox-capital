// Five gold stars. "n" of them are filled.
export default function Stars({ n, size = 18 }: { n: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={n + " out of 5 stars"}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill={i <= n ? "#f4de9c" : "none"} stroke="#d8b259" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8L12 2.8z" />
        </svg>
      ))}
    </span>
  );
}

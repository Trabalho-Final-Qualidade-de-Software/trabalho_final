import { Link } from "react-router-dom";

export function Logo({ to = "/" }: { to?: string }) {
  return (
    <Link className="logo" to={to} aria-label="Afazer, página inicial">
      <svg className="logo__mark" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
        <rect x="1" y="1" width="18" height="18" rx="5" fill="currentColor" />
        <path
          d="m6 10.5 2.6 2.5L14 7.5"
          stroke="var(--color-bg)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Afazer
    </Link>
  );
}

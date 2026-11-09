import type { ReactNode, SVGProps } from "react";
import type { Category } from "@/lib/types";

type Props = SVGProps<SVGSVGElement> & { category: Category };

// One line icon per category, drawn in the same stroke style as icons.tsx.
// Replaces the category emoji so the paper look stays consistent across
// platforms, where emoji fonts differ.
const PATHS: Record<Category, ReactNode> = {
  sports: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m12 7 3.5 2.6-1.3 4.2H9.8L8.5 9.6z" />
      <path d="M12 7V3.2M15.5 9.6l3.6-1.2M14.2 13.8l2.2 3.3M9.8 13.8l-2.2 3.3M8.5 9.6 4.9 8.4" />
    </>
  ),
  social: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 13.6a6.5 6.5 0 0 1 3.5 6.4" />
    </>
  ),
  outdoors: (
    <>
      <path d="M12 3 7 11h3l-4 6h12l-4-6h3z" />
      <path d="M12 17v4" />
    </>
  ),
  games: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" />
      <circle cx="8.5" cy="8.5" r="1" fill="currentColor" />
      <circle cx="15.5" cy="8.5" r="1" fill="currentColor" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
      <circle cx="8.5" cy="15.5" r="1" fill="currentColor" />
      <circle cx="15.5" cy="15.5" r="1" fill="currentColor" />
    </>
  ),
  food: (
    <>
      <path d="M6 3v7M9 3v7M7.5 3v18M7.5 10a1.5 1.5 0 0 1-1.5 0" />
      <path d="M6 10h3" />
      <path d="M17 3c-2 0-3 3-3 6s1 4 3 4v8M17 3v10" />
    </>
  ),
  creative: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2 0-1.2-.8-1.5-.8-2.5 0-1 .8-1.5 2-1.5h1.8c2.2 0 4-1.6 4-3.8C21 6.6 17 3 12 3z" />
      <circle cx="7.5" cy="11" r="1" fill="currentColor" />
      <circle cx="10" cy="7.5" r="1" fill="currentColor" />
      <circle cx="14.5" cy="7" r="1" fill="currentColor" />
    </>
  ),
  fitness: (
    <>
      <path d="M6 8v8M3.5 10v4M18 8v8M20.5 10v4M6 12h12" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V5l11-2v13" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </>
  ),
  entertainment: (
    <>
      <path d="M3.5 10h17v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19z" />
      <path d="m4 10-1-3.5 15.5-3.3 1 3.6" />
      <path d="m7.5 9.3 2.8-4.8M12.5 8.2l2.8-4.8" />
    </>
  ),
  event: (
    <>
      <path d="M5 21 9 9l6 6z" />
      <path d="m10 10 4 4" />
      <path d="M14.5 4.5v.01M19.5 9.5v.01M17 3.5l-1 2M20.5 6l-2 1M15 8.5c1.5-1 3 .5 2.5 2" />
    </>
  ),
};

export function CategoryIcon({ category, ...props }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {PATHS[category]}
    </svg>
  );
}

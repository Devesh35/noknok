import type { ReactNode } from "react";

interface ChipProps {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}

export function Chip({ selected, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl px-4 text-sm font-semibold whitespace-nowrap shadow-cut-sm transition duration-200 active:scale-95 ${
        selected
          ? "bg-sun text-ink tilt-r"
          : "bg-surface text-body hover:-translate-y-0.5 hover:bg-surface-hi"
      }`}
    >
      {children}
    </button>
  );
}

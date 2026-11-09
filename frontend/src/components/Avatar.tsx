import type { User } from "@/lib/types";

// Flat card stock from the paper cutout palette.
const COLORS = [
  "bg-brand-600",
  "bg-mint",
  "bg-sky",
  "bg-rose",
  "bg-sun",
  "bg-forest",
  "bg-brand-700",
  "bg-coral",
];

const SIZES = {
  sm: "h-6 w-6 text-[10px]",
  md: "h-10 w-10 text-sm",
  lg: "h-20 w-20 text-2xl",
  xl: "h-24 w-24 text-3xl md:h-28 md:w-28 md:text-4xl",
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

function colorFor(seed: string): string {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return COLORS[hash % COLORS.length];
}

interface AvatarProps {
  user: Pick<User, "name" | "handle" | "avatarUrl">;
  size?: keyof typeof SIZES;
  className?: string;
}

export function Avatar({ user, size = "md", className = "" }: AvatarProps) {
  const base = `inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-surface-hi ${SIZES[size]} ${className}`;
  if (user.avatarUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={user.avatarUrl} alt={user.name} className={`${base} object-cover`} />;
  }
  return (
    <span className={`${base} ${colorFor(user.handle)}`} title={user.name} aria-hidden="true">
      {initials(user.name)}
    </span>
  );
}

export function AvatarStack({ users, max = 5 }: { users: User[]; max?: number }) {
  const shown = users.slice(0, max);
  const extra = users.length - shown.length;
  return (
    <div className="flex items-center -space-x-1.5">
      {shown.map((user) => (
        <Avatar key={user.id} user={user} />
      ))}
      {extra > 0 && (
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface/80 text-xs font-semibold text-body ring-2 ring-surface-hi backdrop-blur">
          +{extra}
        </span>
      )}
    </div>
  );
}

import { CATEGORY_META, subcategoryLabel } from "@/lib/activity";
import { CategoryIcon } from "@/components/CategoryIcon";
import type { Category } from "@/lib/types";

const BASE =
  "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold whitespace-nowrap";

// Shows the subcategory ("Birthday") when there is one, else the category.
export function CategoryBadge({
  category,
  subcategory,
}: {
  category: Category;
  subcategory?: string;
}) {
  const meta = { ...CATEGORY_META[category], label: subcategoryLabel(category, subcategory) };
  return (
    <span className={`${BASE} bg-surface text-ink shadow-cut-sm tilt-l`}>
      <CategoryIcon category={category} className="h-3.5 w-3.5" />
      {meta.label}
    </span>
  );
}

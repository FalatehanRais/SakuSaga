import { BudgetRowActions } from "@/components/budgets/budget-row-actions";
import { CategoryIcon } from "@/components/category-icon";
import { formatCurrency, localized } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { Budget, Category } from "@/lib/types/finance";
import { cn } from "@/lib/utils";

export function BudgetList({
  items,
  categories,
  t,
  locale,
}: {
  items: Array<Budget & { category: Category }>;
  categories: Category[];
  t: Dictionary;
  locale: Locale;
}) {
  // The budgets page shows the boss "no budget yet" panel with its own CTA
  // while this list is empty, so there is nothing to render here.
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="pixel-panel p-4 sm:p-5">
      <h3 className="font-heading text-sm text-parchment-ink">
        {t.pages.budgetsCategoryTitle}
      </h3>

      <ul className="mt-4 space-y-4">
        {items.map((item) => {
          const percent =
            item.limit > 0
              ? Math.round((item.spent / item.limit) * 100)
              : 0;
          const status =
            percent >= 100
              ? {
                  label: t.pages.budgetsOver,
                  className: "bg-destructive/20 text-[#8a2f20] border-[#a63a28]/40",
                  bar: "#c9553d",
                }
              : percent >= 85
                ? {
                    label: t.pages.budgetsWarning,
                    className: "bg-gold/30 text-[#7a4a13] border-[#8a5a12]/40",
                    bar: "#d08a1e",
                  }
                : {
                    label: t.pages.budgetsOnTrack,
                    className: "bg-success/20 text-[#3f5f1d] border-[#4f6b2a]/40",
                    bar: item.category.color,
                  };

          return (
            <li key={item.categoryId}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="grid size-8 shrink-0 place-items-center border-2 border-parchment-ink/30"
                    style={{ backgroundColor: `${item.category.color}22` }}
                  >
                    <CategoryIcon
                      name={item.category.icon}
                      className="size-4"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-heading text-xs text-parchment-ink">
                      {localized(item.category.name, locale)}
                    </p>
                    <p className="text-[0.6rem] text-parchment-muted">
                      {formatCurrency(item.spent, locale)} /{" "}
                      {formatCurrency(item.limit, locale)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "border px-1.5 py-0.5 font-heading text-[0.5rem] uppercase",
                      status.className,
                    )}
                  >
                    {status.label}
                  </span>
                  <BudgetRowActions
                    key={`${item.categoryId}:${item.limit}`}
                    item={item}
                    categories={categories}
                    t={t}
                    locale={locale}
                  />
                </div>
              </div>

              <div className="mt-2 flex items-center gap-2">
                <div className="h-2.5 flex-1 border-2 border-parchment-ink/30 bg-parchment-ink/10">
                  <div
                    className="h-full"
                    style={{
                      width: `${Math.min(100, percent)}%`,
                      backgroundColor: status.bar,
                    }}
                  />
                </div>
                <span className="w-10 text-right font-number text-[0.85rem] leading-none font-bold text-parchment-muted">
                  {percent}%
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

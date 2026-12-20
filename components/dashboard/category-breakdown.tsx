import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { CategoryIcon } from "@/components/category-icon";
import { Button } from "@/components/ui/button";
import { formatCurrencyCompact, localized } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import type { Budget, Category } from "@/lib/types/finance";

export function CategoryBreakdown({
  items,
  t,
  locale,
  className,
}: {
  items: Array<Budget & { category: Category }>;
  t: Dictionary;
  locale: Locale;
  className?: string;
}) {
  return (
    <section className={className}>
      <div className="pixel-panel p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-heading text-sm text-parchment-ink">
              {t.dashboard.categoriesTitle}
            </h3>
            <p className="mt-1 text-xs text-parchment-muted">
              {t.dashboard.categoriesSubtitle}
            </p>
          </div>
          <span className="pixel-chip text-[0.5rem]">
            {t.common.thisMonth}
          </span>
        </div>

        <ul className="mt-3 space-y-3">
          {items.length === 0 ? (
            <li className="flex flex-col items-start gap-3">
              <p className="text-xs text-parchment-muted">
                {t.dashboard.categoriesEmpty}
              </p>
              <Button asChild variant="outline" size="sm">
                <Link href="/budgets">
                  {t.dashboard.categoriesEmptyAction}
                  <ArrowRight aria-hidden />
                </Link>
              </Button>
            </li>
          ) : null}
          {items.map((item) => {
            const percent =
              item.limit > 0
                ? Math.min(100, Math.round((item.spent / item.limit) * 100))
                : 0;
            return (
              <li key={item.categoryId}>
                <div className="flex items-center justify-between gap-2 text-[0.7rem]">
                  <span className="flex min-w-0 items-center gap-1.5 text-parchment-ink">
                    <span
                      className="grid size-5 shrink-0 place-items-center border border-parchment-ink/30"
                      style={{ backgroundColor: `${item.category.color}22` }}
                    >
                      <CategoryIcon
                        name={item.category.icon}
                        className="size-3"
                      />
                    </span>
                    <span className="truncate">
                      {localized(item.category.name, locale)}
                    </span>
                  </span>
                  <span className="shrink-0 font-number text-[0.9rem] leading-none font-bold text-parchment-muted">
                    {formatCurrencyCompact(item.spent, locale)}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-2 flex-1 border border-parchment-ink/30 bg-parchment-ink/10">
                    <div
                      className="h-full"
                      style={{
                        width: `${percent}%`,
                        backgroundColor:
                          percent >= 100 ? "#c9553d" : item.category.color,
                      }}
                    />
                  </div>
                  <span className="w-8 text-right font-number text-[0.85rem] leading-none font-bold text-parchment-muted">
                    {percent}%
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

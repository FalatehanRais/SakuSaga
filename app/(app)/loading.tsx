import { getI18n } from "@/lib/i18n/server";

/**
 * Instant navigation feedback while the next app route finishes its server
 * queries. Mirrors the header, stat cards and main panel layout.
 */
export default async function AppLoading() {
  const { t } = await getI18n();

  return (
    <div role="status" aria-live="polite" className="space-y-5">
      <span className="sr-only">{t.common.loading}</span>
      <div aria-hidden className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <div className="h-3 w-24 bg-wood-light" />
            <div className="h-7 w-56 max-w-[70vw] bg-wood-light" />
            <div className="h-3 w-72 max-w-[80vw] bg-wood-light/60" />
          </div>
          <div className="h-9 w-36 border-2 border-pixel-shadow bg-wood-light" />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((slot) => (
            <div key={slot} className="pixel-panel-dark h-24 p-4">
              <div className="h-3 w-20 bg-wood-light" />
              <div className="mt-3 h-6 w-28 bg-wood-light/70" />
            </div>
          ))}
        </div>

        <div className="grid gap-5 xl:grid-cols-3">
          <div className="pixel-panel-dark h-64 p-4 xl:col-span-2" />
          <div className="pixel-panel-dark h-64 p-4" />
        </div>
      </div>
    </div>
  );
}

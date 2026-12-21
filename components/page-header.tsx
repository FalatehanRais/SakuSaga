export function PageHeader({
  title,
  description,
  meta,
  actions,
}: {
  title: string;
  description?: string;
  meta?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex animate-rise flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {meta ? (
          <p className="mb-1 font-heading text-[0.55rem] tracking-[0.2em] text-gold uppercase">
            {meta}
          </p>
        ) : null}
        <h2 className="text-2xl leading-tight text-foreground text-pixel-shadow sm:text-3xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}

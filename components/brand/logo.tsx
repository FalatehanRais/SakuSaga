import { PixelSprite } from "@/components/pixel/pixel-sprite";
import { cn } from "@/lib/utils";

export function Logo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <PixelSprite name="coin" size={30} className="drop-shadow-[2px_2px_0_rgba(0,0,0,0.45)]" />
      {!compact ? (
        <span className="font-heading text-lg font-semibold tracking-[0.08em] text-foreground">
          SAKU<span className="text-gold">SAGA</span>
        </span>
      ) : null}
    </span>
  );
}

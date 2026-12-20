"use client";

import type { ReactNode } from "react";

import { PixelSprite } from "@/components/pixel/pixel-sprite";
import type { SpriteName } from "@/components/pixel/pixel-sprite";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  /** Omit (or pass null) for a text-only empty state without the icon box. */
  icon?: SpriteName | null;
  /** False renders the sprite bare, without the bordered icon box. Defaults to true. */
  iconBordered?: boolean;
  title: string;
  description?: string;
  /** Call-to-action slot: usually a dialog trigger or a link button. */
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  iconBordered = true,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("empty-state", className)}>
      {icon ? (
        <div
          className={iconBordered ? "empty-state-icon" : undefined}
          aria-hidden
        >
          <PixelSprite name={icon} size={32} />
        </div>
      ) : null}
      <h3 className="empty-state-title">{title}</h3>
      {description ? (
        <p className="empty-state-desc">{description}</p>
      ) : null}
      {action ? <div className="empty-state-action">{action}</div> : null}
    </div>
  );
}

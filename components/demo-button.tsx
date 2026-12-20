"use client";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function DemoButton({
  children,
  message,
  variant = "default",
  size = "sm",
  className,
  disabled,
}: {
  children: React.ReactNode;
  message: string;
  variant?: "default" | "secondary" | "outline" | "ghost" | "destructive";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
  disabled?: boolean;
}) {
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={cn(className)}
      disabled={disabled}
      onClick={() => toast.success(message)}
    >
      {children}
    </Button>
  );
}

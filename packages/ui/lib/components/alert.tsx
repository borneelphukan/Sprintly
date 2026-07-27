import * as React from "react";

import { cn } from "../utils";
import { Icon } from "./icon";

type AlertVariant = "default" | "error" | "success" | "warning" | "neutral";

function alertVariants({
  variant = "default",
}: {
  variant?: AlertVariant;
} = {}) {
  return cn(
    "relative w-full rounded-lg border border-neutral-light-gray px-4 py-3 text-sm flex items-center gap-3 [&>svg]:shrink-0 [&>svg]:text-current [&>i]:shrink-0 [&>i]:text-current",
    variant === "default" && "bg-card text-card-foreground",
    variant === "error" &&
      "bg-[#FEF3F2] text-[#B42318] border-black/10 [&>svg]:text-current *:data-[slot=alert-description]:text-current",
    variant === "success" &&
      "bg-[#F0FDF4] text-brand-mute-green border-black/10 [&>svg]:text-current *:data-[slot=alert-description]:text-current",
    variant === "warning" &&
      "bg-yellow-200/10 text-yellow-400 border-black/10 [&>svg]:text-current *:data-[slot=alert-description]:text-current",
    variant === "neutral" &&
      "bg-neutral-gray/10 text-neutral-black border-neutral-black/20 [&>svg]:text-current *:data-[slot=alert-description]:text-current"
  );
}

function Alert({
  className,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<"div"> & { variant?: AlertVariant }) {
  const iconMap: Record<string, React.ComponentProps<typeof Icon>["type"]> = {
    default: "info",
    warning: "warning",
    error: "error",
    success: "check",
    neutral: "info",
  };

  const icon = iconMap[variant || "default"];

  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      {icon && <Icon type={icon} />}
      {children}
    </div>
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("mb-1 font-medium leading-none tracking-tight", className)}
      {...props}
    />
  );
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-muted-foreground text-sm [&_p]:leading-relaxed",
        className
      )}
      {...props}
    />
  );
}

export { Alert, AlertDescription, AlertTitle };
export type { AlertVariant };

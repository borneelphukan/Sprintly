import * as React from "react";
import { Icon } from "./icon";

type AlertVariant = "default" | "error" | "success" | "warning" | "neutral";

function alertVariants({
  variant = "default",
}: {
  variant?: AlertVariant;
} = {}) {
  const variantClasses: Record<AlertVariant, string> = {
    default: "bg-white text-gray-100",
    error: "bg-red-200/10 text-red-100 border-black/10 [&>svg]:text-current *:data-[slot=alert-description]:text-current",
    success: "bg-green-200/10 text-green-200 border-black/10 [&>svg]:text-current *:data-[slot=alert-description]:text-current",
    warning: "bg-yellow-200/10 text-yellow-400 border-black/10 [&>svg]:text-current *:data-[slot=alert-description]:text-current",
    neutral: "bg-gray-200/10 text-gray-100 border-gray-100/20 [&>svg]:text-current *:data-[slot=alert-description]:text-current",
  };

  return `
    relative w-full rounded-lg border border-gray-400 px-4 py-3 text-sm flex items-center gap-3 [&>svg]:shrink-0 [&>svg]:text-current [&>i]:shrink-0 [&>i]:text-current
    ${variantClasses[variant] || ""}
  `.trim().replace(/\s+/g, ' ');
}

function Alert({
  className = "",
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
      className={`${alertVariants({ variant })} ${className}`.trim()}
      {...props}
    >
      {icon && <Icon type={icon} />}
      {children}
    </div>
  );
}

function AlertTitle({ className = "", ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={`mb-1 font-medium leading-none tracking-tight ${className}`.trim()}
      {...props}
    />
  );
}

function AlertDescription({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={`text-gray-200 text-sm [&_p]:leading-relaxed ${className}`.trim()}
      {...props}
    />
  );
}

export { Alert, AlertDescription, AlertTitle };
export type { AlertVariant };

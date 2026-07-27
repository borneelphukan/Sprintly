import React, { forwardRef } from "react";

type LayoutVariant = "vertical" | "horizontal";
type LayoutSize = "lg" | "md";

function layoutVariants({
  variant = "vertical",
  size = "md",
  className = "",
}: {
  variant?: LayoutVariant;
  size?: LayoutSize;
  className?: string;
} = {}) {
  return `
    flex self-stretch
    ${variant === "vertical" ? "flex-col" : ""}
    ${variant === "horizontal" ? "flex-row" : ""}
    ${size === "lg" ? "gap-5" : ""}
    ${size === "md" ? "gap-3" : ""}
    ${className}
  `.trim().replace(/\s+/g, ' ');
}

type LayoutProps = React.ComponentPropsWithoutRef<"div"> & {
  variant?: LayoutVariant;
  size?: LayoutSize;
};

const Layout = forwardRef<HTMLDivElement, LayoutProps>(
  ({ className, variant, size, ...props }, ref) => (
    <div
      ref={ref}
      className={layoutVariants({ variant, size, className })}
      {...props}
    />
  )
);

export { Layout };
export type { LayoutVariant, LayoutSize };

import type { MaterialSymbol } from "material-symbols";
import { forwardRef } from "react";
import { cn } from "../utils.ts";

export type IconType = MaterialSymbol;

type IconColor = "primary" | "secondary";
type IconSize = "lg" | "md" | "base" | "sm" | "xs";

function iconVariants({
  color,
  size = "md",
  className,
}: {
  color?: IconColor;
  size?: IconSize;
  className?: string;
} = {}) {
  return cn(
    "material-symbols-outlined leading-none",
    color === "primary" && "text-brand-green",
    color === "secondary" && "text-brand-tech-green",
    size === "lg" && "text-xl!",
    size === "md" && "text-lg!",
    size === "base" && "text-base!",
    size === "sm" && "text-sm!",
    size === "xs" && "text-xs!",
    className
  );
}

type IconProps = React.ComponentPropsWithoutRef<"i"> & {
  type: IconType;
  color?: IconColor;
  size?: IconSize;
};

const Icon = forwardRef<HTMLElement, IconProps>(
  ({ type, color, size, className, ...props }, ref) => {
    return (
      <i
        ref={ref}
        className={cn(
          iconVariants({ color, size, className }),
          props.onClick && "cursor-pointer"
        )}
        {...props}
      >
        {type}
      </i>
    );
  }
);

export { Icon };
export type { IconColor, IconSize };

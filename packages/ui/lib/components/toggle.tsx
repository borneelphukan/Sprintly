import * as TogglePrimitive from "@radix-ui/react-toggle";
import * as React from "react";

type ToggleVariant = "default" | "outline";
type ToggleSize = "default" | "sm" | "lg";

function toggleVariants({
  variant = "default",
  size = "default",
  className = "",
}: {
  variant?: ToggleVariant;
  size?: ToggleSize;
  className?: string;
} = {}) {
  const variantClasses: Record<ToggleVariant, string> = {
    default: "bg-gray-50 border border-gray-400",
    outline: "border border-gray-400 bg-transparent shadow-xs hover:bg-gray-50 hover:text-gray-100",
  };
  const sizeClasses: Record<ToggleSize, string> = {
    default: "h-9 px-2 min-w-9",
    sm: "h-8 px-1.5 min-w-8",
    lg: "h-10 px-2.5 min-w-10",
  };

  return `
    inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium hover:bg-gray-50 hover:text-gray-200 disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-gray-50 data-[state=on]:text-gray-100 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none transition-[color,box-shadow] aria-invalid:ring-destructive/20 aria-invalid:border-destructive whitespace-nowrap
    ${variantClasses[variant] || ""}
    ${sizeClasses[size] || ""}
    ${className}
  `.trim().replace(/\s+/g, ' ');
}

type ToggleProps = Omit<
  React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root>,
  "pressed" | "onPressedChange"
> & {
  variant?: ToggleVariant;
  size?: ToggleSize;
  label: string;
  description?: string;
  icon?: string;
  isActive?: boolean;
  onClick?: () => void;
};

const Toggle = React.forwardRef<
  React.ComponentRef<typeof TogglePrimitive.Root>,
  ToggleProps
>(
  (
    {
      className = "",
      label,
      description,
      icon,
      isActive = false,
      onClick,
      variant,
      size,
      ...props
    },
    ref
  ) => {
    if (description || icon) {
      return (
        <TogglePrimitive.Root
          ref={ref}
          data-slot="toggle-card"
          pressed={isActive}
          onPressedChange={onClick}
          className={`
            flex w-full items-center gap-3 rounded-lg border p-2 transition-colors outline-none focus-visible:ring-1 focus-visible:ring-ring/50
            ${isActive ? "bg-gray-50 border-[#149184]" : "bg-white border-gray-400"}
            ${className}
          `.trim().replace(/\s+/g, ' ')}
          {...props}
        >
          {icon && (
            <div
              className={`flex-shrink-0 rounded-md p-2 ${isActive ? "bg-white" : "bg-gray-50"}`}
            >
              <span className="material-symbols-outlined text-gray-100 text-[20px]">
                {icon}
              </span>
            </div>
          )}
          <div className="text-left flex-1 min-w-0">
            <div className="text-sm text-gray-100 break-words hyphens-auto">
              {label}
            </div>
            {description && (
              <div className="text-xs text-gray-200">{description}</div>
            )}
          </div>
        </TogglePrimitive.Root>
      );
    }

    return (
      <TogglePrimitive.Root
        ref={ref}
        data-slot="toggle-button"
        pressed={isActive}
        onPressedChange={onClick}
        className={`
          ${toggleVariants({ variant, size, className })}
          ${isActive ? "ring-1 border-transparent" : "border-gray-400"}
        `.trim().replace(/\s+/g, ' ')}
        {...props}
      >
        <span>{label}</span>
      </TogglePrimitive.Root>
    );
  }
);

export { Toggle, toggleVariants };
export type { ToggleVariant, ToggleSize };

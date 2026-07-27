"use client";

import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import * as React from "react";

import { toggleVariants, type ToggleVariant, type ToggleSize } from "./toggle";

const ToggleGroupContext = React.createContext<{
  variant?: ToggleVariant;
  size?: ToggleSize;
}>({
  size: "default",
  variant: "default",
});

function ToggleGroup({
  className = "",
  variant,
  size,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & {
  variant?: ToggleVariant;
  size?: ToggleSize;
}) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      className={`group/toggle-group flex w-fit items-center rounded-md data-[variant=outline]:shadow-xs ${className}`.trim()}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  );
}

type ToggleGroupItemProps = React.ComponentPropsWithoutRef<
  typeof ToggleGroupPrimitive.Item
> & {
  variant?: ToggleVariant;
  size?: ToggleSize;
} & {
    label?: string;
    description?: string;
    icon?: string;
  };

const ToggleGroupItem = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Item>,
  ToggleGroupItemProps
>(
  (
    { className = "", children, variant, size, label, description, icon, ...props },
    ref
  ) => {
    const context = React.useContext(ToggleGroupContext);

    if (description || label) {
      return (
        <ToggleGroupPrimitive.Item
          ref={ref}
          data-slot="toggle-group-item"
          data-variant={context.variant || variant}
          data-size={context.size || size}
          className={`
            flex flex-1 items-center gap-4 border border-gray-400 p-3 text-left transition-colors outline-none focus-visible:ring-1 focus-visible:ring-ring/50
            data-[state=on]:bg-gray-50
            data-[state=off]:bg-white
            rounded-none first:rounded-l-md last:rounded-r-md
            border-l-0 first:border-l
            focus:z-10
            ${className}
          `.trim().replace(/\s+/g, ' ')}
          {...props}
        >
          {icon && (
            <div className="flex-shrink-0 rounded-md bg-gray-200 p-2">
              <span className="material-symbols-outlined text-gray-100">
                {icon}
              </span>
            </div>
          )}
          <div className="text-left">
            <div className="text-base text-gray-100">{label}</div>
            <div className="text-sm text-gray-200">{description}</div>
          </div>
        </ToggleGroupPrimitive.Item>
      );
    }

    return (
      <ToggleGroupPrimitive.Item
        ref={ref}
        data-slot="toggle-group-item"
        data-variant={context.variant || variant}
        data-size={context.size || size}
        className={`
          ${toggleVariants({
            variant: context.variant || variant,
            size: context.size || size,
          })}
          min-w-0 flex-1 shrink-0 rounded-none shadow-none first:rounded-l-md last:rounded-r-md focus:z-10 focus-visible:z-10 data-[variant=outline]:border-l-0 data-[variant=outline]:first:border-l
          ${className}
        `.trim().replace(/\s+/g, ' ')}
        {...props}
      >
        {children || label}
      </ToggleGroupPrimitive.Item>
    );
  }
);
ToggleGroupItem.displayName = ToggleGroupPrimitive.Item.displayName;

export { ToggleGroup, ToggleGroupItem };

import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import * as React from "react";

function RadioGroup({
  className = "",
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={`grid gap-3 ${className}`.trim()}
      {...props}
    />
  );
}

function RadioGroupItem({
  className = "",
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={`border-gray-400 aria-invalid:!ring-red-200 aria-invalid:border-destructive aspect-square size-4 shrink-0 rounded-full border shadow-xs transition-[color,box-shadow] outline-none focus:!ring-[2px] focus:!ring-green-200 focus:!ring-offset-2 focus-visible:!ring-[2px] focus-visible:!ring-green-200 focus-visible:!ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-[#149184] data-[state=checked]:border-[#149184] flex items-center justify-center ${className}`.trim()}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex items-center justify-center"
      >
        <div className="size-2 rounded-full bg-white" />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioGroupItem };

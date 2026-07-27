import * as ProgressPrimitive from "@radix-ui/react-progress";
import * as React from "react";

function Progress({
  className = "",
  value,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={`bg-primary/20 relative h-2 w-full overflow-hidden rounded-full ${className}`.trim()}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="bg-[#149184] h-full w-full flex-1 transition-all"
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };

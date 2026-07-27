import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDownIcon } from "lucide-react";
import * as React from "react";

type AccordionMode = "text" | "card";

interface AccordionContextValue {
  mode: AccordionMode;
}

const AccordionContext = React.createContext<AccordionContextValue>({
  mode: "text",
});

function Accordion({
  mode = "text",
  className = "",
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root> & {
  mode?: AccordionMode;
}) {
  return (
    <AccordionContext.Provider value={{ mode }}>
      <AccordionPrimitive.Root
        data-slot="accordion"
        className={`${mode === "card" ? "space-y-4" : ""} ${className}`.trim()}
        {...props}
      />
    </AccordionContext.Provider>
  );
}

function AccordionItem({
  className = "",
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  const { mode } = React.useContext(AccordionContext);

  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={`
        ${mode === "text" ? "border-b last:border-b-0 border-gray-400" : ""}
        ${mode === "card" ? "bg-white text-gray-100 rounded-lg border border-gray-400 bg-gray-50" : ""}
        ${className}
      `.trim().replace(/\s+/g, ' ')}
      {...props}
    />
  );
}

function AccordionTrigger({
  className = "",
  children,
  subtitle,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger> & {
  subtitle?: React.ReactNode;
}) {
  const { mode } = React.useContext(AccordionContext);

  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={`
          focus-visible:border-ring focus-visible:ring-ring/50 flex flex-1 items-start justify-between gap-4 py-4 text-left text-sm font-medium transition-all outline-none group focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&[data-state=open]>svg]:rotate-180
          ${mode === "text" ? "rounded-md" : ""}
          ${mode === "card" ? "px-6" : ""}
          ${className}
        `.trim().replace(/\s+/g, ' ')}
        {...props}
      >
        <div className="flex flex-col gap-1">
          <div className={mode === "text" ? "group-hover:underline" : ""}>
            {children}
          </div>
          {subtitle && (
            <div className="text-gray-200 font-normal">{subtitle}</div>
          )}
        </div>
        <ChevronDownIcon className="text-gray-200 pointer-events-none size-4 shrink-0 translate-y-0.5 transition-transform duration-200" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({
  className = "",
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  const { mode } = React.useContext(AccordionContext);

  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className={`
        data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden
        ${mode === "text" ? "text-sm" : ""}
      `.trim().replace(/\s+/g, ' ')}
      {...props}
    >
      {mode === "card" ? (
        <div
          className={`bg-white border border-gray-400 rounded-lg p-2 m-2 ${className}`.trim()}
        >
          <div className="p-3">{children}</div>
        </div>
      ) : (
        <div className={`pt-0 pb-4 ${className}`.trim()}>{children}</div>
      )}
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };

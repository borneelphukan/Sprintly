import * as React from "react";

import { Check } from "lucide-react";

const StepperContext = React.createContext<{
  activeStep: number;
  orientation: "horizontal" | "vertical";
  isSubStepper: boolean;
  disableConnector: boolean;
  completedSteps?: number[];
}>({
  activeStep: 0,
  orientation: "horizontal",
  isSubStepper: false,
  disableConnector: false,
  completedSteps: undefined,
});

interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
  activeStep?: number;
  orientation?: "horizontal" | "vertical";
  disableConnector?: boolean;
  completedSteps?: number[];
}

function Stepper({
  activeStep = 0,
  orientation = "horizontal",
  disableConnector = false,
  completedSteps,
  className = "",
  children,
  ...props
}: StepperProps) {
  return (
    <StepperContext.Provider
      value={{
        activeStep,
        orientation,
        isSubStepper: false,
        disableConnector,
        completedSteps,
      }}
    >
      <div
        data-slot="stepper"
        className={`flex ${orientation === "vertical" ? "flex-col gap-0" : "flex-row"} ${className}`.trim()}
        {...props}
      >
        {React.Children.map(children, (child, index) => {
          if (React.isValidElement(child)) {
            return React.cloneElement(child, {
              // @ts-expect-error - index is injected dynamically
              index,
              isLast: index === React.Children.count(children) - 1,
            });
          }
          return child;
        })}
      </div>
    </StepperContext.Provider>
  );
}

interface StepperItemProps extends React.HTMLAttributes<HTMLDivElement> {
  index?: number;
  isLast?: boolean;
}

const StepperItemContext = React.createContext<{
  isActive: boolean;
  isCompleted: boolean;
} | null>(null);

function StepperItem({
  className = "",
  children,
  index = 0,
  isLast,
  ...props
}: StepperItemProps) {
  const {
    activeStep,
    orientation,
    isSubStepper,
    disableConnector,
    completedSteps,
  } = React.useContext(StepperContext);
  const isCompleted =
    completedSteps !== undefined
      ? completedSteps.includes(index)
      : index < activeStep;
  const isActive = index === activeStep;

  const childrenArray = React.Children.toArray(children);

  const renderChildren = childrenArray.map((child) => {
    if (React.isValidElement(child)) {
      if (child.type === SubStepper) {
        return orientation === "vertical" ? child : null;
      }
      if (child.type === StepperContent) {
        return child;
      }
      return React.cloneElement(child, {
        // @ts-expect-error - stepper state props are injected dynamically
        isActive,
        isCompleted,
        step: index + 1,
        isLast,
        isFirst: index === 0,
      });
    }
    return child;
  });

  const indicator = renderChildren.find(
    (child) => React.isValidElement(child) && child.type === StepperIndicator
  );
  const content = renderChildren.filter(
    (child) => React.isValidElement(child) && child.type !== StepperIndicator
  );

  const hasSubStepper = childrenArray.some(
    (child) =>
      React.isValidElement(child) &&
      child.type === SubStepper &&
      orientation === "vertical"
  );

  return (
    <StepperItemContext.Provider value={{ isActive, isCompleted }}>
      <div
        data-slot="stepper-item"
        className={`
          relative flex
          ${orientation === "vertical" ? "flex-col" : "flex-1 flex-col"}
          ${className}
        `.trim().replace(/\s+/g, ' ')}
        {...props}
      >
        <div
          className={`
            flex w-full
            ${orientation === "vertical" ? "flex-row items-start gap-4" : "flex-col items-center text-center"}
          `.trim().replace(/\s+/g, ' ')}
        >
          {orientation === "vertical" && !isLast && !disableConnector && (
            <div
              className={`
                absolute w-[2px] bg-border
                ${isSubStepper ? "bottom-[-0.5rem] left-[5px] top-[10px]" : "bottom-[-1rem] left-[11px] top-[12px]"}
              `.trim().replace(/\s+/g, ' ')}
            >
              <div
                className="w-full bg-[#13B76A] transition-all duration-300 ease-linear"
                style={{
                  height: isCompleted
                    ? "100%"
                    : isActive && hasSubStepper
                      ? "50%"
                      : "0%",
                }}
              />
            </div>
          )}

          {orientation === "horizontal" && !isLast && !disableConnector && (
            <div
              className="absolute top-[12px] left-[50%] w-full h-[1.5px] bg-border -z-10 group-data-[orientation=horizontal]:block"
            >
              <div
                className="h-full bg-primary transition-all duration-300 ease-linear"
                style={{
                  width: isCompleted
                    ? "100%"
                    : isActive && hasSubStepper
                      ? "50%"
                      : "0%",
                }}
              />
            </div>
          )}

          <div
            className={`
              flex w-full rounded-md transition-colors duration-200
              ${orientation === "vertical" ? "flex-row items-start gap-4" : "flex-col items-center text-center"}
              ${!isSubStepper && disableConnector ? "p-2" : ""}
              ${isActive && !isSubStepper && disableConnector ? "bg-gray-50 border border-gray-400" : ""}
            `.trim().replace(/\s+/g, ' ')}
          >
            {indicator}

            <div className="flex flex-col w-full pt-0.5">{content}</div>
          </div>
        </div>
      </div>
    </StepperItemContext.Provider>
  );
}

interface StepperIndicatorProps extends React.HTMLAttributes<HTMLDivElement> {
  isActive?: boolean;
  isCompleted?: boolean;
  step?: number;
  icon?: React.ReactNode;
  isLast?: boolean;
  isFirst?: boolean;
}

function StepperIndicator({
  className = "",
  isActive,
  isCompleted,
  step,
  icon,
  isLast,
  isFirst,
  ...props
}: StepperIndicatorProps) {
  const { isSubStepper, disableConnector } = React.useContext(StepperContext);

  if (isSubStepper) {
    let bgColor = "bg-gray-400";
    if (isActive) {
      bgColor = "bg-[#13B76A] ring-4 ring-[#13B76A]";
    } else if (isCompleted) {
      bgColor = "bg-[#13B76A] ring-2 ring-[#F0FDF4]";
    }

    return (
      <div
        data-slot="stepper-indicator"
        className={`relative z-10 flex h-3 w-3 shrink-0 rounded-full mt-1 transition-colors ${bgColor} ${className}`.trim()}
        {...props}
      />
    );
  }

  return (
    <div
      data-slot="stepper-indicator"
      className={`
        relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-medium transition-all duration-200
        ${!disableConnector ? "bg-white" : ""}
        ${
          isCompleted
            ? "bg-[#13B76A] text-white"
            : isActive
              ? disableConnector
                ? "text-primary"
                : "border-2 border-card text-primary"
              : disableConnector
                ? "text-gray-200"
                : "border-2 border-muted text-gray-200"
        }
        ${className}
      `.trim().replace(/\s+/g, ' ')}
      {...props}
    >
      {isActive && !disableConnector && (
        <div
          className={`
            absolute -inset-[3px] rounded-full border-[2px] border-gray-400 rotate-45 pointer-events-none
            ${!isFirst && !isLast ? "border-b-[#13B76A] border-l-[#13B76A]" : ""}
          `.trim().replace(/\s+/g, ' ')}
        />
      )}
      {isCompleted ? <Check className="h-3 w-3" /> : icon || step}
    </div>
  );
}

function StepperContent({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const { orientation, isSubStepper } = React.useContext(StepperContext);
  return (
    <div
      data-slot="stepper-content"
      className={`
        ${orientation === "vertical" ? (isSubStepper ? "pl-0 pb-2" : "pl-0 pb-4") : "mt-2"}
        ${className}
      `.trim().replace(/\s+/g, ' ')}
      {...props}
    />
  );
}

function StepperTitle({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  const { isSubStepper } = React.useContext(StepperContext);
  return (
    <h3
      data-slot="stepper-title"
      className={`font-medium leading-none tracking-tight ${isSubStepper ? "text-xs" : "text-sm"} ${className}`.trim()}
      {...props}
    />
  );
}

function StepperDescription({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="stepper-description"
      className={`text-xs text-gray-200 mt-1 ${className}`.trim()}
      {...props}
    />
  );
}

function SubStepper({
  className = "",
  children,
  activeStep = 0,
  disableConnector = false,
  ...props
}: StepperProps) {
  const { orientation: parentOrientation } = React.useContext(StepperContext);
  const parentItem = React.useContext(StepperItemContext);
  const effectiveActiveStep =
    parentItem && !parentItem.isActive && !parentItem.isCompleted
      ? -1
      : activeStep;

  return (
    <StepperContext.Provider
      value={{
        activeStep: effectiveActiveStep,
        orientation: parentOrientation,
        isSubStepper: true,
        disableConnector,
      }}
    >
      <div
        data-slot="sub-stepper"
        className={`
          mt-4 flex gap-2
          ${parentOrientation === "vertical" ? "flex-col" : "flex-row"}
          ${className}
        `.trim().replace(/\s+/g, ' ')}
        {...props}
      >
        {React.Children.map(children, (child, index) => {
          if (React.isValidElement(child)) {
            return React.cloneElement(child, {
              // @ts-expect-error - index is injected dynamically
              index,
              isLast: index === React.Children.count(children) - 1,
            });
          }
          return child;
        })}
      </div>
    </StepperContext.Provider>
  );
}

export {
  Stepper,
  StepperItem,
  StepperIndicator,
  StepperContent,
  StepperTitle,
  StepperDescription,
  SubStepper,
};

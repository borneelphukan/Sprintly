import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import * as React from "react";
import {
  DayButton,
  DayPicker,
  getDefaultClassNames,
  type DateRange,
} from "react-day-picker";
import { de } from "date-fns/locale";

type CalendarModeProps = {
  mode?: "single" | "range" | "multiple";
  selected?: Date | Date[] | DateRange;
  onSelect?: (value: Date | Date[] | DateRange | undefined) => void;
};

import { Button, buttonVariants } from "./button";
import { Input } from "./input";
import { format, isValid, parse } from "date-fns";

function Calendar({
  className = "",
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  showInputField = false,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
  showInputField?: boolean;
}) {
  const { mode, selected, onSelect } = props as CalendarModeProps;
  const defaultClassNames = getDefaultClassNames();

  const [dateStr, setDateStr] = React.useState("");
  const [rangeStartStr, setRangeStartStr] = React.useState("");
  const [rangeEndStr, setRangeEndStr] = React.useState("");

  // Sync inputs with selected props
  React.useEffect(() => {
    if (mode === "single") {
      setDateStr(selected ? format(selected as Date, "dd / MM / yyyy") : "");
    } else if (mode === "range") {
      const range = selected as { from?: Date; to?: Date } | undefined;
      setRangeStartStr(range?.from ? format(range.from, "dd / MM / yyyy") : "");
      setRangeEndStr(range?.to ? format(range.to, "dd / MM / yyyy") : "");
    }
  }, [mode, selected]);

  const handleSingleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setDateStr(val);
    const parsed = parse(val, "dd / MM / yyyy", new Date());
    if (isValid(parsed) && val.length === 14) {
      onSelect?.(parsed);
    }
  };

  const handleRangeStartChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setRangeStartStr(val);
    const parsed = parse(val, "dd / MM / yyyy", new Date());
    if (isValid(parsed) && val.length === 14) {
      const range = selected as { from?: Date; to?: Date } | undefined;
      onSelect?.({ ...range, from: parsed });
    }
  };

  const handleRangeEndChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setRangeEndStr(val);
    const parsed = parse(val, "dd / MM / yyyy", new Date());
    if (isValid(parsed) && val.length === 14) {
      const range = selected as { from?: Date; to?: Date } | undefined;
      onSelect?.(
        range?.from
          ? { from: range.from, to: parsed }
          : { from: range?.from, to: parsed }
      );
    }
  };

  const uuid = React.useId();

  return (
    <div
      className={`
        bg-white group/calendar p-3 [--cell-size:--spacing(8)] [[data-slot=card-content]_&]:bg-transparent [[data-slot=popover-content]_&]:bg-transparent
        ${String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`}
        ${String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`}
        ${className}
      `.trim().replace(/\s+/g, ' ')}
    >
      <DayPicker
        locale={de}
        showOutsideDays={showOutsideDays}
        className="w-fit"
        captionLayout={captionLayout}
        formatters={{
          formatMonthDropdown: (date) =>
            date.toLocaleString("de", { month: "short" }),
          ...formatters,
        }}
        classNames={{
          root: `w-fit ${defaultClassNames.root || ""}`.trim(),
          months: `flex gap-4 flex-col md:flex-row relative ${defaultClassNames.months || ""}`.trim(),
          month: `flex flex-col w-full gap-4 ${defaultClassNames.month || ""}`.trim(),
          nav: `flex items-center gap-1 w-full absolute top-0 inset-x-0 justify-end ${defaultClassNames.nav || ""}`.trim(),
          button_previous: `
            ${buttonVariants({ variant: buttonVariant })}
            size-(--cell-size) aria-disabled:opacity-50 p-0 select-none hover:bg-gray-50 hover:text-gray-100
            ${defaultClassNames.button_previous || ""}
          `.trim().replace(/\s+/g, ' '),
          button_next: `
            ${buttonVariants({ variant: buttonVariant })}
            size-(--cell-size) aria-disabled:opacity-50 p-0 select-none hover:bg-gray-50 hover:text-gray-100
            ${defaultClassNames.button_next || ""}
          `.trim().replace(/\s+/g, ' '),
          month_caption: `flex items-center justify-start h-(--cell-size) w-full pl-2 ${defaultClassNames.month_caption || ""}`.trim(),
          dropdowns: `w-full flex items-center text-sm font-medium justify-center h-(--cell-size) gap-4 ${defaultClassNames.dropdowns || ""}`.trim(),
          dropdown_root: `relative has-focus:border-ring border border-gray-400 shadow-xs has-focus:ring-ring/50 has-focus:ring-[3px] rounded-md ${defaultClassNames.dropdown_root || ""}`.trim(),
          dropdown: `absolute bg-white inset-0 opacity-0 ${defaultClassNames.dropdown || ""}`.trim(),
          caption_label: `
            select-none font-medium
            ${captionLayout === "label" ? "text-sm" : "rounded-md pl-2 pr-1 flex items-center gap-1 text-sm h-8 [&>svg]:text-gray-200 [&>svg]:size-3.5"}
            ${defaultClassNames.caption_label || ""}
          `.trim().replace(/\s+/g, ' '),
          table: "w-full border-collapse",
          weekdays: `flex ${defaultClassNames.weekdays || ""}`.trim(),
          weekday: `text-gray-200 rounded-md flex-1 font-semibold text-[0.8rem] select-none ${defaultClassNames.weekday || ""}`.trim(),
          week: `flex w-full mt-2 ${defaultClassNames.week || ""}`.trim(),
          week_number_header: `select-none w-(--cell-size) ${defaultClassNames.week_number_header || ""}`.trim(),
          week_number: `text-[0.8rem] select-none text-gray-200 ${defaultClassNames.week_number || ""}`.trim(),
          day: `relative w-full h-full p-0 text-center group/day aspect-square select-none ${defaultClassNames.day || ""}`.trim(),
          range_start: `rounded-l-full rounded-r-none bg-[#F0FDF4] ${defaultClassNames.range_start || ""}`.trim(),
          range_middle: `rounded-none bg-[#F0FDF4] ${defaultClassNames.range_middle || ""}`.trim(),
          range_end: `rounded-r-full rounded-l-none bg-[#F0FDF4] ${defaultClassNames.range_end || ""}`.trim(),
          today: `bg-gray-50 text-gray-100 rounded-full data-[selected=true]:rounded-full ${defaultClassNames.today || ""}`.trim(),
          outside: `text-gray-400 aria-selected:text-gray-400 ${defaultClassNames.outside || ""}`.trim(),
          disabled: `text-gray-200 opacity-50 ${defaultClassNames.disabled || ""}`.trim(),
          hidden: `invisible ${defaultClassNames.hidden || ""}`.trim(),
          ...classNames,
        }}
        components={{
          Root: ({ className = "", rootRef, ...props }) => {
            return (
              <div
                data-slot="calendar"
                ref={rootRef}
                className={className}
                {...props}
              />
            );
          },
          Chevron: ({ className = "", orientation, ...props }) => {
            if (orientation === "left") {
              return (
                <ChevronLeftIcon
                  className={`size-4 ${className}`.trim()}
                  {...props}
                />
              );
            }

            if (orientation === "right") {
              return (
                <ChevronRightIcon
                  className={`size-4 ${className}`.trim()}
                  {...props}
                />
              );
            }

            return (
              <ChevronDownIcon className={`size-4 ${className}`.trim()} {...props} />
            );
          },
          DayButton: CalendarDayButton,
          WeekNumber: ({ children, ...props }) => {
            return (
              <td {...props}>
                <div className="flex size-(--cell-size) items-center justify-center text-center">
                  {children}
                </div>
              </td>
            );
          },
          ...components,
        }}
        {...props}
      />
      {showInputField && mode === "single" && (
        <div className="mt-4">
          <Input
            id={`${uuid}-single`}
            label="Date"
            hideLabel
            value={dateStr}
            onChange={handleSingleChange}
            placeholder="DD / MM / YYYY"
            className="w-full"
          />
        </div>
      )}
      {showInputField && mode === "range" && (
        <div className="mt-4 flex flex-col gap-2">
          <Input
            id={`${uuid}-start`}
            label="Start Date"
            hideLabel
            value={rangeStartStr}
            onChange={handleRangeStartChange}
            placeholder="DD / MM / YYYY"
            className="w-full"
          />
          <Input
            id={`${uuid}-end`}
            label="End Date"
            hideLabel
            value={rangeEndStr}
            onChange={handleRangeEndChange}
            placeholder="DD / MM / YYYY"
            className="w-full"
          />
        </div>
      )}
    </div>
  );
}

function CalendarDayButton({
  className = "",
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  const isWeekend = day.date.getDay() === 0 || day.date.getDay() === 6;

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={`
        data-[selected-single=true]:bg-[#149184] data-[selected-single=true]:text-primary-foreground data-[selected-single=true]:hover:bg-[#149184] data-[range-middle=true]:bg-[#F0FDF4] data-[range-middle=true]:text-gray-100 data-[range-middle=true]:hover:bg-[#F0FDF4] data-[range-start=true]:bg-[#149184] data-[range-start=true]:text-primary-foreground data-[range-start=true]:hover:bg-[#149184] data-[range-end=true]:bg-[#149184] data-[range-end=true]:text-primary-foreground data-[range-end=true]:hover:bg-[#149184] group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-ring/50 hover:bg-gray-50 hover:text-gray-100 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 leading-none font-normal rounded-full group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-[3px] data-[range-middle=true]:rounded-none [&>span]:text-xs [&>span]:opacity-70
        ${isWeekend ? "text-gray-200" : ""}
        ${modifiers.outside ? "text-gray-400" : ""}
        ${defaultClassNames.day || ""}
        ${className}
      `.trim().replace(/\s+/g, ' ')}
      {...props}
    />
  );
}

export { Calendar, CalendarDayButton };

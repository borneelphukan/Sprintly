"use client";

import { cn } from "../utils";

export type TabPillGlideItem<T extends string = string> = {
  key: T;
  label: string;
};

type Props<T extends string = string> = {
  items: readonly TabPillGlideItem<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

const TabPillGlide = <T extends string>({
  items,
  value,
  onChange,
  className,
}: Props<T>) => {
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.key === value),
  );
  const count = Math.max(items.length, 1);

  return (
    <div
      className={cn(
        "relative inline-grid w-full rounded-full bg-gray-100 p-1 dark:bg-gray-700",
        className,
      )}
      style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
    >
      <span
        className="absolute bottom-1 top-1 rounded-full bg-white shadow transition-all duration-200 ease-out dark:bg-gray-600"
        style={{
          left: `calc(${activeIndex} * ${100 / count}% + 4px)`,
          width: `calc(${100 / count}% - 8px)`,
        }}
      />
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => onChange(item.key)}
          className={cn(
            "relative z-10 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
            value === item.key
              ? "text-dark dark:text-light"
              : "text-gray-500 hover:text-dark dark:text-gray-400 dark:hover:text-light",
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
};

export { TabPillGlide };

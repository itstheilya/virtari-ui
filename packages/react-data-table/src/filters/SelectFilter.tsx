import { forwardRef, useMemo } from "react";
import type { Column } from "@tanstack/react-table";
import { Checkbox } from "@virtari-packages/react-checkbox";
import { cn } from "@virtari-packages/utils";

import { useDataTableStatic } from "../DataTableContext";
import { useColumnFilter } from "../use-column-filter";
import { columnLabel } from "../utils/column-label";
import { OptionSelect } from "./OptionSelect";

export interface SelectFilterOption {
  value: string;
  label?: string;
}

export interface SelectFilterProps<TData = unknown, TValue = unknown> {
  column: Column<TData, TValue>;
  options?: (string | SelectFilterOption)[];
  /** Allow several values. Shows a list of checkboxes. Default false. */
  multiple?: boolean;
  placeholder?: string;
  className?: string;
}

export const SelectFilter = forwardRef<HTMLButtonElement, SelectFilterProps>(
  function SelectFilter(
    {
      column,
      options,
      multiple = false,
      placeholder,
      className,
    },
    ref,
  ) {
    const { labels } = useDataTableStatic();
    const { value, setValue } = useColumnFilter<string | string[]>(column);

    /* Auto-derive options from faceted unique values when none provided. */
    const facet = options ? undefined : column.getFacetedUniqueValues();
    const resolvedOptions = useMemo<Required<SelectFilterOption>[]>(() => {
      if (options) {
        return options.map((o) =>
          typeof o === "string"
            ? { value: o, label: o }
            : { value: o.value, label: o.label ?? o.value },
        );
      }
      return Array.from(facet?.keys() ?? [])
        .filter((k) => k != null && k !== "")
        .map((k) => ({ value: String(k), label: String(k) }));
    }, [options, facet]);

    const name = labels.filterColumn(columnLabel(column as Column<unknown, unknown>));
    if (multiple) {
      const chosen = Array.isArray(value) ? value : [];
      return (
        <div role="group" aria-label={name} className={cn("vds-data-table-filter-options", className)}>
          {resolvedOptions.map((option) => (
            <label key={option.value} className="vds-data-table-column-visibility-item">
              <Checkbox
                checked={chosen.includes(option.value)}
                onCheckedChange={(checked) => {
                  const next = resolvedOptions
                    .map((item) => item.value)
                    .filter((item) => (item === option.value ? checked === true : chosen.includes(item)));
                  setValue(next.length > 0 ? next : undefined);
                }}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      );
    }
    return (
      <OptionSelect
        ref={ref}
        size="sm"
        aria-label={name}
        className={cn("vds-data-table-filter-select", className)}
        value={typeof value === "string" ? value : ""}
        onValueChange={(next) => setValue(next === "" ? undefined : next)}
        options={resolvedOptions}
        emptyLabel={placeholder ?? labels.allOptions}
      />
    );
  },
);

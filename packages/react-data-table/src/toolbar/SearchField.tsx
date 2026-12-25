import { useEffect, useRef, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { InputField, InputIcon } from "@virtari-packages/react-input";
import type { InputSize } from "@virtari-packages/react-input";
import { cn } from "@virtari-packages/utils";
import { IconSearch } from "@virtari-packages/react-icons";

import { useDataTableContext } from "../DataTableContext";

export interface DataTableSearchFieldProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "children" | "defaultValue" | "onChange" | "size" | "value"
  > {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  debounceMs?: number;
  clearable?: boolean;
  icon?: ReactNode;
  inputSize?: InputSize;
  wrapperClassName?: string;
}

export function DataTableSearchField({
  value,
  defaultValue,
  onValueChange,
  debounceMs = 150,
  clearable = true,
  icon,
  inputSize = "md",
  className,
  wrapperClassName,
  placeholder = "Search",
  "aria-label": ariaLabel = "Search table",
  style,
  ...props
}: DataTableSearchFieldProps) {
  const { table } = useDataTableContext();
  const tableValue = String(table.getState().globalFilter ?? "");
  const controlled = value !== undefined;
  const [local, setLocal] = useState(value ?? defaultValue ?? tableValue);
  const lastTableValue = useRef(tableValue);

  useEffect(() => {
    if (controlled) setLocal(value ?? "");
  }, [controlled, value]);

  /* Follow resets made outside this input, but not its own commits. */
  useEffect(() => {
    if (tableValue === lastTableValue.current) return;
    lastTableValue.current = tableValue;
    if (!controlled) setLocal(tableValue);
  }, [controlled, tableValue]);

  useEffect(() => {
    if (local === tableValue) return;
    const id = window.setTimeout(() => {
      lastTableValue.current = local;
      table.setGlobalFilter(local);
      onValueChange?.(local);
    }, debounceMs);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [local, debounceMs]);

  return (
    <InputField
      {...props}
      className={cn("vds-data-table-search-field", wrapperClassName)}
      inputClassName={className}
      inputStyle={style}
      size={inputSize}
      type="search"
      value={local}
      onChange={(event) => setLocal(event.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      leftSection={<InputIcon side="start">{icon ?? <IconSearch stroke={1.75} focusable={false} />}</InputIcon>}
      clearable={clearable}
      clearLabel="Clear search"
    />
  );
}

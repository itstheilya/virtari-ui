import { forwardRef } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@virtari-packages/react-select";
import type { SelectTriggerProps } from "@virtari-packages/react-select";

/** Stands for "no choice", because an item cannot have an empty value. */
const NONE = "__none";

export interface OptionSelectProps extends Omit<SelectTriggerProps, "children" | "value" | "ref"> {
  value: string;
  onValueChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  /** Adds a first option that clears the choice. */
  emptyLabel?: string;
}

/** A Select from a plain list of options. */
export const OptionSelect = forwardRef<HTMLButtonElement, OptionSelectProps>(function OptionSelect(
  { value, onValueChange, options, emptyLabel, ...props },
  ref,
) {
  return (
    <Select
      value={value === "" ? (emptyLabel === undefined ? "" : NONE) : value}
      onValueChange={(next) => onValueChange(next === NONE ? "" : next)}
    >
      <SelectTrigger ref={ref} {...props}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {emptyLabel !== undefined && <SelectItem value={NONE}>{emptyLabel}</SelectItem>}
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
});

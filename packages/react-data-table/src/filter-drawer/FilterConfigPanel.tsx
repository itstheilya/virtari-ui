import { useId, useState } from "react";
import { Button } from "@virtari-packages/react-button";
import { Input } from "@virtari-packages/react-input";
import { cn } from "@virtari-packages/utils";

import { OptionSelect } from "../filters/OptionSelect";
import type {
  ComparisonOperator,
  FilterCondition,
  FilterFieldDefinition,
} from "./types";

const OPERATORS_BY_TYPE: Record<
  FilterFieldDefinition["type"],
  { value: ComparisonOperator; label: string }[]
> = {
  text: [
    { value: "contains", label: "Contains" },
    { value: "notContains", label: "Does not contain" },
    { value: "equals", label: "Equals" },
    { value: "notEquals", label: "Does not equal" },
  ],
  number: [
    { value: "equals", label: "Equals" },
    { value: "notEquals", label: "Not equal" },
    { value: "greaterThan", label: "Greater than" },
    { value: "lessThan", label: "Less than" },
    { value: "between", label: "Between" },
  ],
  date: [
    { value: "equals", label: "On" },
    { value: "greaterThan", label: "After" },
    { value: "lessThan", label: "Before" },
    { value: "between", label: "Between" },
  ],
  "date-range": [{ value: "between", label: "Between" }],
  select: [
    { value: "equals", label: "Is" },
    { value: "notEquals", label: "Is not" },
  ],
  boolean: [{ value: "equals", label: "Is" }],
};

export interface FilterConfigPanelProps {
  field: FilterFieldDefinition;
  onAdd: (cond: FilterCondition) => void;
  onCancel: () => void;
}

export function FilterConfigPanel({
  field,
  onAdd,
  onCancel,
}: FilterConfigPanelProps) {
  const operators = OPERATORS_BY_TYPE[field.type];
  const [comparison, setComparison] = useState<ComparisonOperator>(
    operators[0]!.value,
  );
  const [value, setValue] = useState<string>(
    field.type === "boolean" ? "true" : "",
  );
  const [value2, setValue2] = useState<string>("");

  const id = useId();
  const inputType =
    field.type === "number"
      ? "number"
      : field.type === "date" || field.type === "date-range"
        ? "date"
        : "text";

  const canAdd =
    comparison === "between"
      ? value !== "" && value2 !== ""
      : value !== "";

  const handleAdd = () => {
    const cond: FilterCondition = {
      id: `cond-${Date.now()}`,
      fieldId: field.id,
      fieldLabel: field.label,
      comparison,
      value:
        field.type === "number" ? Number(value) :
        field.type === "boolean" ? value === "true" :
        field.type === "select"
          ? (field.options?.find((opt) => String(opt.value) === value)?.value ?? value)
          : value,
      value2:
        comparison === "between"
          ? field.type === "number"
            ? Number(value2)
            : value2
          : undefined,
    };
    onAdd(cond);
  };

  return (
    <div className="vds-data-table-filter-config">
      <div className="vds-data-table-filter-config-row">
        <label htmlFor={`${id}-operator`} className="vds-data-table-filter-config-label">Operator</label>
        <OptionSelect
          id={`${id}-operator`}
          size="sm"
          value={comparison}
          onValueChange={(next) => setComparison(next as ComparisonOperator)}
          options={operators}
        />
      </div>

      <div className="vds-data-table-filter-config-row">
        <label htmlFor={`${id}-value`} className="vds-data-table-filter-config-label">Value</label>
        {field.type === "select" ? (
          <OptionSelect
            id={`${id}-value`}
            size="sm"
            value={value}
            onValueChange={setValue}
            options={(field.options ?? []).map((option) => ({
              value: String(option.value),
              label: option.label,
            }))}
            emptyLabel="—"
          />
        ) : field.type === "boolean" ? (
          <OptionSelect
            id={`${id}-value`}
            size="sm"
            value={value}
            onValueChange={setValue}
            options={[
              { value: "true", label: "True" },
              { value: "false", label: "False" },
            ]}
          />
        ) : (
          <Input
            id={`${id}-value`}
            inputSize="sm"
            type={inputType}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={field.placeholder}
          />
        )}
      </div>

      {comparison === "between" && (
        <div className="vds-data-table-filter-config-row">
          <label htmlFor={`${id}-value2`} className="vds-data-table-filter-config-label">And</label>
          <Input
            id={`${id}-value2`}
            inputSize="sm"
            type={inputType}
            value={value2}
            onChange={(e) => setValue2(e.target.value)}
          />
        </div>
      )}

      <div className="vds-data-table-filter-config-actions">
        <Button
          onClick={onCancel}
          variant="ghost"
          color="contrast"
          size="sm"
          className={cn(
            "vds-data-table-toolbar-button",
            "vds-data-table-filter-config-cancel",
          )}
        >
          Cancel
        </Button>
        <Button
          onClick={handleAdd}
          disabled={!canAdd}
          data-intent="primary"
          variant="solid"
          color="primary"
          size="sm"
          className={cn("vds-data-table-toolbar-button")}
        >
          Add filter
        </Button>
      </div>
    </div>
  );
}

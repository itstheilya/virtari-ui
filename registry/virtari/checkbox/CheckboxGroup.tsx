import { controlText } from "../../lib/utils/controlText";
import { cn } from "../../lib/utils/cn";
import { useId, useMemo, type ComponentPropsWithoutRef, type ReactNode, type Ref } from "react";
import { IconAlertCircle } from "../icons";
import { CheckboxGroupContext } from "./context";

export interface CheckboxGroupProps
  extends Omit<ComponentPropsWithoutRef<"div">, "role"> {
  label?: ReactNode;
  description?: ReactNode;
  /** Truthy renders a role="alert" message and propagates error=true to descendant checkboxes. */
  error?: ReactNode;
  /** Shows a red asterisk next to the label + sets aria-required on the group. */
  required?: boolean;
  /** Propagates disabled to every descendant Checkbox / CheckboxField / CheckboxCard. */
  disabled?: boolean;
  orientation?: "vertical" | "horizontal";
  /** Default form field name inherited by descendant checkboxes; an item name overrides it. */
  name?: string;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export function CheckboxGroup({
  label,
  description,
  error,
  required = false,
  disabled = false,
  orientation = "vertical",
  name,
  className,
  children,
  ref,
  id: idProp,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: CheckboxGroupProps) {
  const reactId = useId();
  const groupId = idProp ?? `vds-checkbox-group-${reactId}`;
  const labelId = `${groupId}-label`;
  const descriptionId = `${groupId}-description`;
  const errorId = `${groupId}-error`;

  const hasError = Boolean(error);

  const describedBy =
    [description ? descriptionId : null, hasError ? errorId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const contextValue = useMemo(
    () => ({ disabled, error: hasError, name, describedBy }),
    [disabled, hasError, name, describedBy],
  );

  return (
    <CheckboxGroupContext.Provider value={contextValue}>
      <div
        ref={ref}
        id={groupId}
        role="group"
        aria-labelledby={label ? labelId : undefined}
        aria-describedby={[ariaDescribedBy, describedBy].filter(Boolean).join(" ") || undefined}
        aria-invalid={hasError || undefined}
        aria-required={required || undefined}
        aria-disabled={disabled || undefined}
        data-orientation={orientation}
        data-error={hasError ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn("vds-checkbox-group", className)}
        {...rest}
      >
        {(label || description) && (
          <div className="vds-checkbox-group-header">
            {label && (
              <span id={labelId} className="vds-checkbox-group-label">
                {controlText(label, "vds-bidi", rest.dir)}
                {required ? (
                  <span
                    aria-hidden="true"
                    className="vds-checkbox-group-required"
                  >
                    *
                  </span>
                ) : null}
              </span>
            )}
            {description && (
              <span
                id={descriptionId}
                dir={rest.dir ?? "auto"} className="vds-checkbox-group-description vds-bidi"
              >
                {description}
              </span>
            )}
          </div>
        )}

        <div className="vds-checkbox-group-items">{children}</div>

        <p
          id={errorId}
          role={hasError ? "alert" : undefined}
          aria-hidden={hasError ? undefined : true}
          data-visible={hasError ? "" : undefined}
          data-empty={hasError ? undefined : ""}
          className="vds-checkbox-group-error"
        >
          <span className="vds-checkbox-group-error-body">
            <IconAlertCircle
              stroke={2}
              aria-hidden
              focusable={false}
              className="vds-checkbox-group-error-icon"
            />
            <span dir={rest.dir ?? "auto"} className="vds-bidi">{error}</span>
          </span>
        </p>
      </div>
    </CheckboxGroupContext.Provider>
  );
}

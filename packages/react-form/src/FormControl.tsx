import { forwardRef, useContext } from "react";
import { Slot } from "@virtari-packages/primitives/slot";
import type { ComponentPropsWithoutRef } from "react";

import { FormItemContext } from "./context";
import { useFormField } from "./use-form-field";

export interface FormControlProps extends ComponentPropsWithoutRef<typeof Slot> {}

/**
 * Wraps a single form control (Input/Select/Checkbox/…) via Slot and
 * injects the id + aria wiring derived from the enclosing FormField/FormItem.
 * The child receives `id`, `aria-describedby`, and `aria-invalid`.
 */
export const FormControl = forwardRef<HTMLElement, FormControlProps>(
  function FormControl(props, ref) {
    const { error, formItemId } = useFormField();
    const item = useContext(FormItemContext);
    // Reference only parts that are rendered, so no id dangles.
    const describedBy =
      [item?.descriptionId, error ? item?.messageId : undefined]
        .filter(Boolean)
        .join(" ") || undefined;
    return (
      <Slot
        ref={ref}
        id={formItemId}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        {...props}
      />
    );
  },
);

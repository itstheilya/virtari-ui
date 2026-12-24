import { forwardRef, useContext, useEffect } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "@virtari-packages/utils";

import { FormItemContext } from "./context";
import { useFormField } from "./use-form-field";

export interface FormDescriptionProps
  extends HTMLAttributes<HTMLParagraphElement> {}

export const FormDescription = forwardRef<
  HTMLParagraphElement,
  FormDescriptionProps
>(function FormDescription({ className, id, ...props }, ref) {
  const { formDescriptionId } = useFormField();
  const descriptionId = id ?? formDescriptionId;
  const register = useContext(FormItemContext)?.setDescriptionId;
  useEffect(() => {
    register?.(descriptionId);
    return () => register?.(undefined);
  }, [descriptionId, register]);
  return (
    <p
      ref={ref}
      id={descriptionId}
      className={cn("vds-form-item-description", className)}
      {...props}
    />
  );
});

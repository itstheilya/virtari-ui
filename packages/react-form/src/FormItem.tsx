import { forwardRef, useId, useMemo, useState } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "@virtari-packages/utils";

import { FormItemContext } from "./context";

export type FormItemOrientation = "vertical" | "horizontal";

export interface FormItemProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: FormItemOrientation;
}

export const FormItem = forwardRef<HTMLDivElement, FormItemProps>(
  function FormItem(
    { className, orientation = "vertical", ...props },
    ref,
  ) {
    const id = useId();
    const [descriptionId, setDescriptionId] = useState<string>();
    const [messageId, setMessageId] = useState<string>();
    const value = useMemo(
      () => ({ id, descriptionId, messageId, setDescriptionId, setMessageId }),
      [id, descriptionId, messageId],
    );
    return (
      <FormItemContext.Provider value={value}>
        <div
          ref={ref}
          data-orientation={orientation}
          className={cn("vds-form-item", className)}
          {...props}
        />
      </FormItemContext.Provider>
    );
  },
);

import { forwardRef, useContext, useEffect } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@virtari-packages/utils";

import { FormItemContext } from "./context";
import { useFormField } from "./use-form-field";

export interface FormMessageProps
  extends HTMLAttributes<HTMLParagraphElement> {
  /**
   * Override content. When omitted, the component reads `error.message` from
   * the form state. When there is no error, the component renders nothing.
   */
  children?: ReactNode;
}

export const FormMessage = forwardRef<HTMLParagraphElement, FormMessageProps>(
  function FormMessage({ className, children, id, ...props }, ref) {
    const { error, formMessageId } = useFormField();
    const messageId = id ?? formMessageId;
    const register = useContext(FormItemContext)?.setMessageId;
    useEffect(() => {
      register?.(messageId);
      return () => register?.(undefined);
    }, [messageId, register]);
    const body = children ?? (error?.message ? String(error.message) : null);
    const hasBody = Boolean(body);
    return (
      <p
        ref={ref}
        id={messageId}
        role={hasBody ? "alert" : undefined}
        aria-hidden={hasBody ? undefined : true}
        data-visible={hasBody ? "" : undefined}
        data-empty={hasBody ? undefined : ""}
        className={cn("vds-form-item-message", className)}
        {...props}
      >
        <span className="vds-form-item-message-body">{body}</span>
      </p>
    );
  },
);

import type { RefObject } from "react";
import { useLabelTarget } from "@virtari-packages/native-label";
import type { TextInputRef } from "@virtari-packages/native-utils";
import { useFormScopeField } from "./formScope";

/**
 * Makes a text input the target of its field and its form: a press on the label
 * focuses it, the return key of the field before it reaches it, and it takes the
 * focus after a failed submit.
 */
export function useFieldTarget(input: RefObject<TextInputRef | null>, { invalid, disabled, readOnly }: { invalid: boolean; disabled: boolean; readOnly: boolean }) {
  const focus = () => input.current?.focus();
  useLabelTarget(disabled ? undefined : focus);
  return useFormScopeField({ focus, node: () => input.current, invalid, enabled: !disabled && !readOnly });
}

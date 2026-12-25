import { useEffect, useState } from "react";

/**
 * True while `node` sits in a disabled `<fieldset>`. The browser disables
 * native controls there by itself; a custom control (a `role="slider"` span,
 * a roving-focus root) has to ask. Content of the fieldset's first `<legend>`
 * stays enabled, as it does natively.
 */
export function useFieldsetDisabled(node: Element | null): boolean {
  const [disabled, setDisabled] = useState(false);

  useEffect(() => {
    const fieldsets: HTMLFieldSetElement[] = [];
    for (
      let fieldset = node?.parentElement?.closest("fieldset");
      fieldset;
      fieldset = fieldset.parentElement?.closest("fieldset")
    ) {
      fieldsets.push(fieldset);
    }
    if (!node || fieldsets.length === 0) {
      setDisabled(false);
      return;
    }
    const read = () =>
      setDisabled(
        fieldsets.some(
          (fieldset) =>
            fieldset.disabled && !fieldset.querySelector(":scope > legend")?.contains(node),
        ),
      );
    read();
    const observer = new MutationObserver(read);
    for (const fieldset of fieldsets) {
      observer.observe(fieldset, { attributes: true, attributeFilter: ["disabled"] });
    }
    return () => observer.disconnect();
  }, [node]);

  return disabled;
}

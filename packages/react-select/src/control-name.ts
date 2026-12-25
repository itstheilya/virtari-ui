/**
 * Naming props that give a popup the name of the control that opens it, so a
 * listbox or dialog is not announced without one. `useText` falls back to the
 * control's own text, which names a button but not a select showing a value.
 */
export function controlName(
  control: HTMLElement | null | undefined,
  useText = false
): { "aria-label"?: string; "aria-labelledby"?: string } {
  if (!control) return {};
  const labelledBy = control.getAttribute('aria-labelledby');
  if (labelledBy) return { 'aria-labelledby': labelledBy };
  const label =
    control.getAttribute('aria-label') ??
    (control as HTMLButtonElement).labels?.[0]?.textContent ??
    (control.id
      ? control.ownerDocument.querySelector(`label[for="${CSS.escape(control.id)}"]`)?.textContent
      : null) ??
    (useText ? control.textContent : null);
  const name = label?.trim();
  return name ? { 'aria-label': name } : {};
}

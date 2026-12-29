/** Resolve the original digits, since a segment can constrain or replace them. */
export function resolveTypedClock(hourText: string, minuteText: string, suffix: string) {
  const hour = Number(hourText);
  const minute = Number(minuteText);
  if (!/^\d{1,2}$/.test(hourText) || hour < 1 || hour > 12 ||
      (minuteText !== "" && (!/^\d{2}$/.test(minuteText) || minute > 59))) {
    return null;
  }
  return { hour: hour % 12 + (/p/i.test(suffix) ? 12 : 0), minute };
}

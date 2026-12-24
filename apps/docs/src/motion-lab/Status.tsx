/** What this build contains and what has not been checked yet. Update on every publish. */
export function Status() {
  return (
    <section className="lab-status" aria-labelledby="lab-status-title">
      <h2 id="lab-status-title">Version 1, 24 December 2026</h2>
      <ul>
        <li>In this version: the new motion on Virtari's own components, and an optional glass surface. The motion is adapted from Liquid Glass UI (MIT).</li>
        <li>Coming next: the UX, color and code fixes. They are being made now and are not in this version.</li>
        <li>Known problem: a loading button is slightly off its expected layout in automated checks.</li>
        <li>Select closes at once, without an exit motion.</li>
        <li>Not tested yet: Safari and Firefox, real phones, browser autofill, and the motion of every example under All components.</li>
      </ul>
    </section>
  );
}

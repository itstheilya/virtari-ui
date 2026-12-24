/** What this build contains and what has not been checked yet. Update on every publish. */
export function Status() {
  return (
    <section className="lab-status" aria-labelledby="lab-status-title">
      <h2 id="lab-status-title">Version 3, 25 December 2026</h2>
      <ul>
        <li>New: quicker and smoother timings, a full Liquid Glass mode, and tabs whose indicator you can drag. Try the first two sections and the Travel section.</li>
        <li>Also in this version: the new colors, the UX and code fixes, and the redesigned site under All components.</li>
        <li>Checked in Chromium: 43 regression pages give the same results as before this work, and text on glass keeps at least 4.5:1 contrast in the measured cases.</li>
        <li>The bending at glass edges shows in Chrome and Edge with a mouse. Other browsers and touch screens show the blur.</li>
        <li>Not tested yet: Safari, Firefox, real phones, and speed on a real graphics card.</li>
      </ul>
    </section>
  );
}

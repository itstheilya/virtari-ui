import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Calendar,
  CalendarDate,
  DatePicker,
  DatePickerPresets,
  DateRangePicker,
  RangeCalendar,
  TimeField,
  parseZonedDateTime,
  toCalendar,
  createCalendar,
} from '@virtari-packages/react-date-picker';
import '@virtari-packages/core';
import '@virtari-packages/tokens';
import '@virtari-packages/react-date-picker/styles';
import '@virtari-packages/react-date-picker/range-picker/styles';

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const settle = async () => { await wait(60); await new Promise(requestAnimationFrame); };

/* Moves "now" forward without waiting for the clock. */
const RealDate = Date;
let shift = 0;
globalThis.Date = class extends RealDate {
  constructor(...args: unknown[]) {
    if (args.length) super(...(args as [number])); else super(RealDate.now() + shift);
  }
} as DateConstructor;

const errors: string[] = [];
const consoleError = console.error;
console.error = (...args: unknown[]) => { errors.push(args.map(String).join(' ')); consoleError(...args); };

const spring = new CalendarDate(2026, 3, 20);
let timeValue: { hour: number; minute: number } | null = null;
let zoned = '';

function TimeCase() {
  const [value, setValue] = useState<never | null>(null);
  return <TimeField value={value} onChange={next => { timeValue = next as never; setValue(next as never); }} overlayMode="popover" aria-label="Start" granularity="second" />;
}
function ZonedCase() {
  const [value, setValue] = useState(parseZonedDateTime('2026-03-20T08:00[Asia/Tehran]') as never);
  return <TimeField value={value} onChange={next => { zoned = String(next); setValue(next as never); }} overlayMode="popover" aria-label="Zoned" />;
}
const setters: Record<string, (value: never) => void> = {};
function PresetCase() {
  const [value, setValue] = useState<CalendarDate>(toCalendar(spring, createCalendar('persian')) as CalendarDate);
  setters.preset = setValue as never;
  return <DatePickerPresets value={value} onSelect={next => setValue(next as CalendarDate)} presets={[
    { id: 'spring', label: 'Spring', value: spring }, { id: 'other', label: 'Other', value: new CalendarDate(2026, 5, 1) }]} />;
}

function App() {
  const [report, setReport] = useState('Running');
  useEffect(() => { let alive = true; (async () => {
    await document.fonts.ready; await wait(400);
    const checks: string[] = [];
    const check = (label: string, pass: boolean, detail?: unknown) => checks.push(`${pass ? 'PASS' : 'FAIL'} ${label}${pass ? '' : ` (${String(detail ?? '')})`}`);
    const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
    const one = (selector: string) => document.querySelector<HTMLElement>(selector)!;
    const button = (scope: string, text: string) => all(`${scope} button`).find(node => node.textContent!.trim() === text)!;
    const key = (name: string) => {
      const target = document.activeElement!;
      target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
      target.dispatchEvent(new KeyboardEvent('keyup', { key: name, bubbles: true, cancelable: true }));
    };
    const press = (target: HTMLElement) => {
      for (const type of ['pointerdown', 'pointerup'] as const) target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: 'mouse', button: 0, pointerId: 1 }));
      target.click();
    };
    const form = one('#form') as HTMLFormElement;
    const data = (name: string) => new FormData(form).get(name);
    const headingYear = (scope: string) => all(`${scope} .vds-calendar-heading-button`)[1].textContent;

    // Form values
    check('Persian calendar submits a Gregorian ISO date', data('day') === '2026-03-20', data('day'));
    check('range submits both ends', data('from') === '2026-03-20' && data('to') === '2026-03-25', `${data('from')} ${data('to')}`);
    check('disabled picker is not submitted', data('off') === null);
    const segment = one('#day [role="spinbutton"]'); segment.focus(); key('ArrowUp'); await settle();
    const rangeSegment = one('#range [role="spinbutton"]'); rangeSegment.focus(); key('ArrowUp'); await settle();
    const changed = data('day') !== '2026-03-20' && data('from') !== '2026-03-20';
    form.reset(); await settle();
    check('form reset restores both pickers', changed && data('day') === '2026-03-20' && data('from') === '2026-03-20', `${changed} ${data('day')} ${data('from')}`);

    // Calendar system and locale
    check('calendar="gregory" overrides a Persian locale', ['2026', '۲۰۲۶'].includes(headingYear('#gregory')!), headingYear('#gregory'));
    check('calendar is applied to a locale that already has extensions', headingYear('#extended') === '1447', headingYear('#extended'));
    check('locale prop localizes weekdays, digits and year', one('#persian .vds-calendar-weekday').textContent === 'ش' && all('#persian .vds-calendar-cell').some(node => node.textContent === '۱') && headingYear('#persian') === '۱۴۰۴', `${one('#persian .vds-calendar-weekday').textContent} ${headingYear('#persian')}`);
    check('locale prop sets the direction', getComputedStyle(one('#persian .vds-calendar')).direction === 'rtl');
    check('a Latin calendar stays left to right in an RTL page', getComputedStyle(one('#latin .vds-calendar')).direction === 'ltr');
    const selected = one('#persian .vds-calendar-cell[data-selected]'); selected.focus(); key('ArrowLeft'); await settle();
    check('left arrow moves to the next day in RTL', document.activeElement!.textContent === '۱', document.activeElement!.textContent);
    check('Hebrew leap month and the next year show two months', all('#hebrew .vds-calendar-month').length === 2, all('#hebrew .vds-calendar-month').length);

    // Year wheel limits
    errors.length = 0;
    all('#limits .vds-calendar-heading-button')[1].click(); await settle();
    const years = all('#limits .vds-time-wheel-item').map(node => Number(node.textContent));
    check('year list follows minValue and maxValue', years[0] === 1950 && years.at(-1) === 2027, `${years[0]}-${years.at(-1)}`);
    button('#limits', 'Cancel').click(); await settle();

    // Overlay
    const trigger = one('#day .vds-date-picker-trigger'); trigger.focus(); press(trigger); await wait(400);
    const content = one('.vds-date-picker-content');
    const dialogName = (content.getAttribute('aria-labelledby') ?? '').split(' ').map(id => document.getElementById(id)?.textContent || document.getElementById(id)?.getAttribute('aria-label') || '').join(' ').trim();
    check('date picker popup is named by its field', content.getAttribute('role') === 'dialog' && dialogName.includes('Day'), dialogName);
    check('calendar opens in the picker direction', Boolean(content) && getComputedStyle(content).direction === 'rtl', content && getComputedStyle(content).direction);
    all('.vds-date-picker-content .vds-calendar-heading-button')[0].click(); await settle();
    button('.vds-date-picker-content', 'Cancel').click(); await settle();
    check('changing the view does not update the parent during render', !errors.some(text => text.includes('Cannot update a component')), errors.find(text => text.includes('Cannot update')));
    press(all('.vds-date-picker-content .vds-calendar-cell:not([data-disabled]):not([hidden])')[4]); await settle();
    button('.vds-date-picker-content', 'Apply').click(); await wait(1000);
    check('applying a date updates the form value', data('day') === '2026-02-24', data('day'));
    check('closing returns focus to the trigger', document.activeElement === trigger, document.activeElement!.className || document.activeElement!.tagName);

    // Presets
    const checkedPreset = () => all('#presets [role="radio"]').filter(node => node.getAttribute('aria-checked') === 'true').length;
    check('preset matches the same day in another calendar', checkedPreset() === 1, checkedPreset());
    (setters.preset as unknown as (value: CalendarDate) => void)(new CalendarDate(2026, 4, 2)); await settle();
    check('preset clears when the date no longer matches', checkedPreset() === 0, checkedPreset());

    // Time picker
    one('#time .vds-time-field-picker-trigger').click(); await wait(300);
    const wheel = (label: string, value: string) => one(`.vds-time-field-picker-content [role="option"][aria-label="${label} ${value}"]`);
    wheel('Hour', '09').click(); await settle();
    shift += 61_000;
    wheel('Minute', '30').click(); await settle(); await wait(200);
    button('.vds-time-field-picker-content', 'Apply').click(); await wait(300);
    check('the clock does not replace a time being chosen', timeValue?.hour === 9 && timeValue.minute === 30, JSON.stringify(timeValue));
    one('#zoned .vds-time-field-picker-trigger').click(); await wait(300);
    wheel('Hour', '10').click(); await settle();
    button('.vds-time-field-picker-content', 'Apply').click(); await wait(300);
    check('the time picker keeps the date and time zone', zoned === '2026-03-20T10:00:00+03:30[Asia/Tehran]', zoned);

    if (alive) setReport(`${checks.filter(item => item.startsWith('PASS')).length}/${checks.length} checks passed\n${checks.join('\n')}`);
  })().catch(error => { if (alive) setReport(`FAIL fixture crashed: ${error.stack}`); }); return () => { alive = false; }; }, []);
  return <main style={{ padding: 24, display: 'grid', gap: 24, color: 'var(--vds-color-text)', background: 'var(--vds-color-surface)' }}>
    <h1>Date picker package-only checks</h1>
    <pre id="results" style={{ whiteSpace: 'pre-wrap' }}>{report}</pre>
    <form id="form" style={{ display: 'grid', gap: 16 }}>
      <div id="day"><DatePicker label="Day" name="day" defaultValue={spring} calendar="persian" locale="fa-IR" /></div>
      <div id="range"><DateRangePicker label="Range" startName="from" endName="to" defaultValue={{ start: spring, end: spring.add({ days: 5 }) }} locale="en-US" /></div>
      <DatePicker label="Off" name="off" defaultValue={spring} isDisabled />
    </form>
    <div id="gregory"><Calendar aria-label="Gregorian" defaultValue={spring} locale="fa-IR" calendar="gregory" /></div>
    <div id="extended"><Calendar aria-label="Extended" defaultValue={spring} locale="ar-SA-u-nu-latn" calendar="islamic-umalqura" /></div>
    <div id="persian"><Calendar aria-label="Persian" defaultValue={spring} locale="fa-IR" /></div>
    <div id="latin" dir="rtl"><Calendar aria-label="Latin" defaultValue={spring} locale="en-US" /></div>
    <div id="hebrew"><RangeCalendar aria-label="Hebrew" locale="en-US" calendar="hebrew" visibleDuration={{ months: 2 }}
      defaultValue={{ start: new CalendarDate(createCalendar('hebrew'), 5784, 13, 5), end: new CalendarDate(createCalendar('hebrew'), 5784, 13, 6) }} /></div>
    <div id="limits"><Calendar aria-label="Limits" defaultValue={spring} minValue={new CalendarDate(1950, 1, 1)} maxValue={new CalendarDate(2027, 6, 1)} locale="en-US" /></div>
    <div id="presets"><PresetCase /></div>
    <div id="time"><TimeCase /></div>
    <div id="zoned"><ZonedCase /></div>
  </main>;
}
createRoot(document.getElementById('root')!).render(<App />);

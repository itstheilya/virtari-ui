import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@virtari-packages/core';
import '@virtari-packages/tokens';
import '@virtari-packages/react-editor/tokens';
import '@virtari-packages/react-editor/styles';
import '@virtari-packages/react-color-picker/styles';
import '@virtari-packages/react-yoopta-editor/tokens';
import '@virtari-packages/react-yoopta-editor/styles';
import { ColorPicker, parseColorString } from '@virtari-packages/react-color-picker';
import { Editor } from '@virtari-packages/react-editor';
import { YooptaEditor, type YooptaContentValue } from '@virtari-packages/react-yoopta-editor';

const wait = (ms = 80) => new Promise(resolve => setTimeout(resolve, ms));
const text = (value: string, format = 0) => ({ type: 'text', version: 1, text: value, format, style: '', mode: 'normal', detail: 0 });
const block = { version: 1, format: '', indent: 0, direction: 'ltr' };
const unsafeLexical = JSON.stringify({ root: { type: 'root', ...block, children: [
  { type: 'paragraph', ...block, textFormat: 0, textStyle: '', children: [
    { type: 'link', ...block, url: 'java\nscript:alert(1)', rel: null, target: null, title: null, children: [text('unsafe link')] },
    { type: 'link', ...block, url: 'https://example.com/', rel: null, target: null, title: null, children: [text('safe link')] },
  ] },
  { type: 'vds-editor-media', version: 1, kind: 'embed', alt: 'Unsafe embed', src: 'javascript:parent.document.title="changed"' },
] } });
const unsafeYoopta = {
  p1: { id: 'p1', type: 'Paragraph', meta: { order: 0, depth: 0 }, value: [{ id: 'p1e', type: 'paragraph', props: { nodeType: 'block' }, children: [
    { text: 'See ' },
    { id: 'l1', type: 'link', props: { nodeType: 'inline', url: 'javascript:alert(1)', target: '_self' }, children: [{ text: 'unsafe' }] },
    { text: ' and ' },
    { id: 'l2', type: 'link', props: { nodeType: 'inline', url: 'https://example.com/', target: '_blank' }, children: [{ text: 'safe' }] },
    { text: '.' },
  ] }] },
  e1: { id: 'e1', type: 'Embed', meta: { order: 1, depth: 0 }, value: [{ id: 'e1e', type: 'embed', props: { nodeType: 'void', provider: { type: 'x', id: 'x', url: 'x', embedUrl: 'javascript:alert(1)' }, sizes: { width: 200, height: 80 } }, children: [{ text: '' }] }] },
  t1: { id: 't1', type: 'TodoList', meta: { order: 2, depth: 0 }, value: [{ id: 't1e', type: 'todo-list', props: { nodeType: 'block', checked: false }, children: [{ text: 'Task' }] }] },
} as unknown as YooptaContentValue;

function setInput(input: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function App() {
  const [report, setReport] = useState('Running');
  const [color, setColor] = useState('#ffffff');
  const output = useRef('');
  useEffect(() => { (async () => {
    await document.fonts.ready; await wait(1200);
    const results: string[] = [];
    const check = (name: string, ok: boolean) => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
    const find = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

    for (const [input, expected] of [['red', [255, 0, 0]], ['gold', [255, 215, 0]], ['oklch(1 0 0)', [255, 255, 255]], ['#0f08', [0, 255, 0]]] as const) {
      const parsed = parseColorString(input);
      check(`parses ${input}`, !!parsed && [parsed.r, parsed.g, parsed.b].every((channel, i) => Math.abs(channel - expected[i]) <= 1));
    }
    check('rejects malformed colors', ['#12', 'rgb(1, 2)', 'nonsense'].every(input => parseColorString(input) === null));

    const hue = find('#picker [role="slider"][aria-label*="ue"]');
    const before = Number(hue.getAttribute('aria-valuenow'));
    for (let i = 0; i < 5; i++) { hue.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })); await wait(30); }
    check('hue moves on an achromatic color', Number(hue.getAttribute('aria-valuenow')) > before);
    const hex = find<HTMLInputElement>('#picker .vds-color-picker-value-input');
    hex.focus();
    for (const draft of ['1', '12', '12a', '12ab', '12ab3', '12ab34']) { setInput(hex, draft); await wait(20); if (hex.value.toLowerCase() !== draft) { check(`hex draft ${draft} is kept`, false); break; } }
    hex.blur(); await wait();
    check('typed hex is applied', find('#picker-value').textContent!.toLowerCase().includes('12ab34'));

    const lexicalLinks = [...document.querySelectorAll<HTMLAnchorElement>('#lexical a')];
    check('editor neutralizes script links', lexicalLinks.length === 2 && !/script:/i.test(lexicalLinks[0].href) && lexicalLinks[1].href === 'https://example.com/');
    check('editor neutralizes script embeds', ![...document.querySelectorAll('#lexical iframe')].some(frame => /script:/i.test(frame.getAttribute('src') ?? '')) && document.title !== 'changed');
    const surface = find('#lexical [contenteditable="true"]');
    surface.focus(); getSelection()!.selectAllChildren(lexicalLinks[1]); getSelection()!.collapseToEnd(); await wait();
    document.execCommand('insertText', false, '!'); await wait(300);
    check('editor change output has no script URL', output.current.includes('example.com') && !/script:/i.test(output.current));

    const yooptaLinks = [...document.querySelectorAll<HTMLAnchorElement>('#yoopta a')];
    check('block editor neutralizes script links', yooptaLinks.length === 2 && !yooptaLinks[0].hasAttribute('href') && yooptaLinks[1].href === 'https://example.com/');
    const frame = find('#yoopta iframe');
    check('block editor neutralizes script embeds', !!frame && !frame.hasAttribute('src'));
    const todo = find('#yoopta [role="checkbox"]');
    todo.click(); await wait();
    check('read-only task stays unchecked', find('#yoopta [role="checkbox"]').getAttribute('aria-checked') === 'false');
    const paragraph = find('#yoopta p');
    getSelection()!.selectAllChildren(paragraph); await wait();
    check('read-only selection shows no toolbar', !document.querySelector('.vds-yoo-toolbar'));
    getSelection()!.removeAllRanges();
    setReport(results.join('\n'));
  })(); }, []);
  return <main style={{ padding: 16, maxWidth: 900, margin: 'auto' }}><h1>Rich content quality</h1><pre id="results">{report}</pre>
    <div id="picker"><ColorPicker mode="solid" defaultFormat="hex" value={color} onValueChange={setColor} /></div><output id="picker-value">{color}</output>
    <div id="lexical"><Editor initialValue={unsafeLexical} initialValueFormat="json" changeSerialization={{ html: true, markdown: true }} onChange={payload => { output.current = JSON.stringify([payload.html, payload.markdown, payload.json]); }} /></div>
    <div id="yoopta"><YooptaEditor value={unsafeYoopta} readOnly /></div>
  </main>;
}
createRoot(document.getElementById('root')!).render(<App />);

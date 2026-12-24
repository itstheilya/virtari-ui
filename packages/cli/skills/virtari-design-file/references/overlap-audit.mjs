#!/usr/bin/env node
// Overlap audit for the Virtari design file.
// Input: one or more JSON files holding the result of
//   node.get {id: <page id>, depth: 3, fields: ["name","type","absoluteBounds","children"]}
// (the raw tool response or just its `result`). Prints one line per finding and
// exits 1 when any exists.
import { readFileSync } from 'node:fs';

const VARIANT_GAP = 12, SET_EDGE = 16, SPILL = 2;
const box = node => node?.absoluteBounds ? [node.absoluteBounds.x, node.absoluteBounds.y, node.absoluteBounds.x + node.absoluteBounds.width, node.absoluteBounds.y + node.absoluteBounds.height] : null;
// Distance between two boxes; negative when they overlap.
const distance = (a, b) => Math.max(Math.max(a[0], b[0]) - Math.min(a[2], b[2]), Math.max(a[1], b[1]) - Math.min(a[3], b[3]));
const round = value => Math.round(value * 10) / 10;

export function audit(page) {
  const findings = [];
  const pairs = (nodes, minimum, kind, where) => {
    const boxed = nodes.map(node => [node, box(node)]).filter(([, bounds]) => bounds);
    for (let i = 0; i < boxed.length; i++) for (let j = i + 1; j < boxed.length; j++) {
      const gap = distance(boxed[i][1], boxed[j][1]);
      if (gap < minimum) findings.push({ kind, where, a: boxed[i][0].name, b: boxed[j][0].name, gap: round(gap) });
    }
  };
  const top = page.children ?? [];
  pairs(top, 0, 'overlap', page.name);
  const walk = (node, path) => {
    const bounds = box(node), children = node.children ?? [];
    if (node.type === 'COMPONENT_SET') {
      pairs(children, VARIANT_GAP, 'variants-too-close', path);
      for (const variant of children) {
        const inner = box(variant);
        if (!inner || !bounds) continue;
        const edge = Math.min(inner[0] - bounds[0], inner[1] - bounds[1], bounds[2] - inner[2], bounds[3] - inner[3]);
        if (edge < SET_EDGE) findings.push({ kind: 'variant-near-set-edge', where: path, a: variant.name, b: 'set edge', gap: round(edge) });
      }
    }
    if (bounds && node.type !== 'PAGE') for (const child of children) {
      const inner = box(child);
      if (!inner) continue;
      const spill = Math.max(bounds[0] - inner[0], bounds[1] - inner[1], inner[2] - bounds[2], inner[3] - bounds[3]);
      if (spill > SPILL) findings.push({ kind: 'spill', where: path, a: child.name, b: node.name, gap: round(spill) });
    }
    for (const child of children) walk(child, `${path} / ${child.name}`);
  };
  for (const node of top) walk(node, `${page.name} / ${node.name}`);
  return findings;
}

const unwrap = value => value?.data?.result ?? value?.result ?? value;

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  let total = 0;
  for (const file of process.argv.slice(2)) {
    const data = unwrap(JSON.parse(readFileSync(file, 'utf8')));
    for (const page of Array.isArray(data) ? data : data.pages ?? [data]) {
      const findings = audit(page);
      total += findings.length;
      console.log(`${findings.length ? 'FAIL' : 'OK  '} ${page.name}${findings.length ? ` (${findings.length})` : ''}`);
      for (const finding of findings) console.log(`  ${finding.kind}: "${finding.a}" and "${finding.b}" in ${finding.where}, distance ${finding.gap}`);
    }
  }
  if (!process.argv[2]) console.log('Usage: node overlap-audit.mjs <node.get result>.json ...');
  process.exit(total ? 1 : 0);
}

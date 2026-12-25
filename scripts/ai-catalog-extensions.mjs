// Derived catalog collections beyond packages, tokens and utilities: checked
// rules, surface modes, motion roles, icons, charts and authored skills.
// Everything here is read from repository source; authored JSON only adds the
// words a source file cannot carry (when to use a mode, what a spring is for).

const RULE_BLOCK = /<!--\s*virtari-rules:start([^>]*?)-->([\s\S]*?)<!--\s*virtari-rules:end\s*-->/g;
const attribute = (text, name) => text.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? null;
const cells = line => line.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(cell => cell.trim().replaceAll('\\|', '|'));

/**
 * Read every rule table that sits between virtari-rules markers.
 * The opening marker may carry area="react|react-native|design-file" and
 * checker="<command>". Without them a table under native/ belongs to React
 * Native, and any other to React and virtari check.
 */
export function readRuleTables(documents, checkerRules) {
  const rules = [];
  for (const [sourceId, text] of documents) for (const block of text.matchAll(RULE_BLOCK)) {
    const native = sourceId.startsWith('native/');
    const area = attribute(block[1], 'area') ?? (native ? 'react-native' : 'react');
    const checker = attribute(block[1], 'checker') ?? (native ? 'the native check' : 'virtari check');
    const rows = block[2].split('\n').filter(line => line.trim().startsWith('|'));
    if (rows.length < 3) throw new Error(`Rule table in ${sourceId} has no rows`);
    const header = cells(rows[0]).map(cell => cell.toLowerCase());
    const at = name => header.findIndex(cell => cell.startsWith(name));
    const [idAt, nameAt, failsAt, fixAt, checkedAt] = [at('id'), at('name'), at('fails'), at('do instead'), at('checked')];
    if (idAt < 0 || failsAt < 0 || fixAt < 0) throw new Error(`Rule table in ${sourceId} needs ID, Fails on and Do instead columns`);
    for (const row of rows.slice(2)) {
      const cell = cells(row), id = cell[idAt];
      if (!/^[A-Z]{2,4}\d{3}$/.test(id)) throw new Error(`Invalid rule ID ${id} in ${sourceId}`);
      const known = area === 'react' ? checkerRules[id] : null;
      if (area === 'react' && checker === 'virtari check' && !known) throw new Error(`${sourceId} lists ${id}, which the checker does not define`);
      const checkedBy = checkedAt < 0 ? checker : cell[checkedAt] || 'review';
      rules.push({ id, name: nameAt < 0 ? known?.name ?? id : cell[nameAt], area, checkedBy, automatic: checkedBy !== 'review', failsOn: cell[failsAt], doInstead: cell[fixAt], fix: known?.fix ?? cell[fixAt], sourceId });
    }
  }
  return rules;
}

/** How a mode is turned on in React Native: tonal is in the tokens, every other mode is the object its `native-surface-<mode>` package exports. */
function nativeMode(id, nativeSource) {
  if (id === 'tonal') return /export const tonal\s*:\s*SurfaceMode\b/.test(nativeSource('native-tokens/src/surfaces.ts') ?? '') ? '<VirtariProvider>, which is tonal when surfaceStyle is left out' : null;
  const name = (nativeSource(`native-surface-${id}/src/index.ts`) ?? '').match(/export const (\w+)\s*:\s*SurfaceMode\b/)?.[1];
  return name ? `import { ${name} } from "@virtari-packages/native-surface-${id}"; <VirtariProvider surfaceStyle={${name}}>` : null;
}

/**
 * One record per surface mode, with the tokens its selector sets. A mode with `drawnBy` is another way to draw the
 * mode in `surfaceStyle`: it has a package and a hook of its own, and no attribute value.
 * `nativeSource` reads a file under native/packages, or returns null when it is not in the snapshot.
 */
export function buildModes(authoredModes, tokens, nativeSource = () => null) {
  // Tonal is the default, so it is written on the bare selectors of the tokens. Every other mode is a surface-* package.
  const isTonal = token => token.sourceId === 'packages/tokens/src/surface-styles.css' && /^(:root|\[data-surface-style\])/.test(token.selector);
  const selectorOf = id => new RegExp(`\\[data-surface-style=["']?${id}["']?\\]`);
  const inSource = new Set(['tonal', ...tokens.flatMap(token => Array.from(token.selector.matchAll(/\[data-surface-style=["']?([a-z-]+)["']?\]/g), match => match[1]))]);
  for (const mode of authoredModes) if (!inSource.has(mode.surfaceStyle ?? mode.id)) throw new Error(`Authored surface mode ${mode.id} is not defined by any [data-surface-style] selector`);
  for (const id of inSource) if (!authoredModes.some(mode => mode.id === id)) throw new Error(`Surface mode ${id} has no authored guidance in ai/authoring`);
  return authoredModes.map(({ surfaceStyle, drawnBy, ...mode }) => {
    const own = tokens.filter(token => mode.id === 'tonal' ? isTonal(token) : drawnBy ? token.sourceId.startsWith(`packages/surface-${mode.id}/`) : selectorOf(mode.id).test(token.selector));
    const names = [...new Set(own.map(token => token.name))].sort();
    return {
      ...mode,
      attribute: 'data-surface-style',
      install: mode.id === 'tonal' ? null : `virtari add surface-${mode.id}`,
      react: drawnBy ? `<html data-surface-style="${surfaceStyle}">, and ${drawnBy}() from "@virtari-packages/surface-${mode.id}/effect" once, near the root of the app` : `<html data-surface-style="${mode.id}">, or the same attribute on one large region`,
      reactNative: nativeMode(mode.id, nativeSource),
      tokenNames: names,
      sourceIds: [...new Set(own.map(token => token.sourceId))].sort(),
    };
  });
}

const MOTION_KIND = [
  [/^--vds-spring-[a-z]+-duration$/, 'spring-duration'],
  [/^--vds-spring-/, 'spring'],
  [/^--vds-duration-/, 'duration'],
  [/^--vds-ease-/, 'easing'],
  [/^--vds-transition-/, 'transition'],
  [/^--vds-press-/, 'press'],
];

/** Motion roles by name: the default value, the reduced-motion value and what each is for. */
export function buildMotion(authoredMotion, tokens, nativeSpringSource) {
  const records = new Map();
  for (const token of tokens) {
    if (!/^packages\/tokens\/src\/(motion|transition)\.css$/.test(token.sourceId)) continue;
    const kind = MOTION_KIND.find(([pattern]) => pattern.test(token.name))?.[1];
    if (!kind) continue;
    const reduced = token.conditions.some(condition => /prefers-reduced-motion/.test(condition));
    const fallback = token.conditions.some(condition => /@supports/.test(condition));
    const record = records.get(token.name) ?? { id: token.name, name: token.name, kind, value: null, reducedMotionValue: null, fallbackValue: null, use: null, pairWith: null, reactNative: null, sourceId: token.sourceId, line: token.line };
    if (reduced) record.reducedMotionValue ??= token.value;
    else if (fallback) record.fallbackValue ??= token.value;
    else if (record.value === null) Object.assign(record, { value: token.value, sourceId: token.sourceId, line: token.line });
    records.set(token.name, record);
  }
  for (const entry of authoredMotion) {
    const record = records.get(entry.id);
    // An optional entry describes a role that another change is about to add.
    if (!record && entry.optional) continue;
    if (!record) throw new Error(`Authored motion role ${entry.id} is not a token in motion.css or transition.css`);
    record.use = entry.use;
  }
  const laws = (nativeSpringSource ?? '').match(/export const springLaws\s*=\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
  const nativeSprings = new Set(Array.from(laws.matchAll(/^\s*"?([a-z]+)"?\s*:\s*\{/gm), match => match[1]));
  for (const record of records.values()) {
    if (record.value === null) record.value = record.fallbackValue ?? record.reducedMotionValue;
    if (record.kind === 'spring') {
      const name = record.name.slice('--vds-spring-'.length);
      if (records.has(`${record.name}-duration`)) record.pairWith = `${record.name}-duration`;
      if (nativeSprings.has(name)) record.reactNative = `springTo(value, "${name}", reduced)`;
    }
    if (!record.use && record.kind !== 'spring-duration') throw new Error(`Motion role ${record.name} needs a "use" entry in ai/authoring`);
  }
  return [...records.values()].sort((a, b) => a.id.localeCompare(b.id, 'en'));
}

const words = name => name.replace(/^Icon/, '').replace(/([a-z])([A-Z0-9])/g, '$1 $2').replace(/([0-9])([A-Z])/g, '$1 $2').toLowerCase().split(' ').filter(Boolean);

/** Every icon component the icon package forwards, searchable by the words in its name. */
export function buildIcons(dependencyExports) {
  if (!dependencyExports) return [];
  return dependencyExports.symbols
    .filter(symbol => symbol.kind === 'export' && /^Icon[A-Z0-9]/.test(symbol.name))
    .map(symbol => {
      const keywords = words(symbol.name), filled = keywords.at(-1) === 'filled';
      return { id: symbol.name, name: symbol.name, style: filled ? 'filled' : 'outline', keywords: filled ? keywords.slice(0, -1) : keywords };
    });
}

/** Chart palette roles, plus the components of any chart package once one exists. */
export function buildCharts(packages, tokens) {
  const palette = new Map();
  for (const token of tokens) {
    if (!/^--vds-(color-)?chart-/.test(token.name) || !token.sourceId.startsWith('packages/tokens/')) continue;
    const record = palette.get(token.name) ?? { id: token.name, kind: 'color', name: token.name, value: token.value, scopedValues: [], sourceId: token.sourceId, line: token.line };
    if (palette.has(token.name)) record.scopedValues.push({ selector: token.selector, conditions: token.conditions, value: token.value });
    palette.set(token.name, record);
  }
  const components = packages.filter(pkg => /chart/.test(pkg.id)).flatMap(pkg => pkg.publicSymbols
    .filter(symbol => symbol.kind === 'export' && /^[A-Z]/.test(symbol.name))
    .map(symbol => ({ id: `${pkg.id}/${symbol.name}`, kind: 'component', name: symbol.name, packageId: pkg.id, platform: pkg.platform, entrypoint: symbol.entrypoint, sourceId: symbol.sourceId })));
  return [...components, ...[...palette.values()].sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }))];
}

/** Fail when an authored skill names a token or utility that the source does not define. */
const CHOICE_BLOCK = /<!--\s*virtari-components:start\s*-->([\s\S]*?)<!--\s*virtari-components:end\s*-->/g;

/** The component choice tables of a document, with every component they name verified as an exported symbol. */
export function readComponentChoices(label, text, symbols) {
  const tables = [...text.matchAll(CHOICE_BLOCK)].map(block => block[1].trim());
  for (const tableText of tables) for (const row of tableText.split('\n').slice(2)) {
    const use = row.split('|')[2] ?? '';
    for (const match of use.matchAll(/`([A-Z][A-Za-z0-9]+)`/g)) {
      if (!symbols.has(match[1])) throw new Error(`${label} tells agents to use ${match[1]}, which no Virtari package exports`);
    }
  }
  return tables;
}

export function assertRealNames(label, text, tokenNames, utilityNames) {
  for (const match of text.matchAll(/--vds-[a-z0-9-]+(\*|\{)?/g)) {
    const name = match[0];
    if (match[1] || name.endsWith('-')) {
      const prefix = name.replace(/[*{]$/, '');
      if (![...tokenNames].some(token => token.startsWith(prefix))) throw new Error(`${label} names the token family ${name}, which does not exist`);
    } else if (!tokenNames.has(name)) throw new Error(`${label} names ${name}, which is not a Virtari token`);
  }
  for (const match of text.matchAll(/(?<![\w-])((?:sm|md|lg|xl|2xl):)?vds-u-[a-z0-9/.-]*[a-z0-9]\*?/g)) {
    const name = match[0];
    if (name.endsWith('*')) continue;
    if (!utilityNames.has(name)) throw new Error(`${label} names ${name}, which is not a generated utility`);
  }
}

import fs from 'node:fs';
import crypto from 'node:crypto';

export const COLLECTIONS = ['packages', 'sections', 'tokens', 'utilities', 'examples', 'sources', 'rules', 'modes', 'motion', 'icons', 'charts', 'skills'];
export const PLATFORMS = ['react', 'react-native', 'design-file', 'web'];
export const AREAS = ['react', 'react-native', 'design-file'];
export const LIMITS = { records: 50, sourceLength: 32000, checkFiles: 20, checkFileLength: 200000 };

export class LookupError extends Error {}

export function loadKnowledge(dataDirectory) {
  const catalog = JSON.parse(fs.readFileSync(new URL('catalog.json', dataDirectory), 'utf8'));
  const sources = JSON.parse(fs.readFileSync(new URL('sources.json', dataDirectory), 'utf8'));
  if (catalog.schemaVersion !== 1) throw new Error('Unsupported Virtari catalog schema; rebuild the MCP snapshot.');
  const indexes = new Map();
  for (const collection of COLLECTIONS) {
    if (!Array.isArray(catalog[collection])) throw new Error(`Missing collection: ${collection}`);
    const index = new Map();
    for (const record of catalog[collection]) {
      if (typeof record.id !== 'string' || index.has(record.id)) throw new Error(`Invalid or duplicate ID in ${collection}`);
      index.set(record.id, record);
    }
    indexes.set(collection, index);
  }
  for (const record of catalog.sources) {
    if (!Object.hasOwn(sources, record.id) || typeof sources[record.id] !== 'string') throw new Error(`Missing source snapshot: ${record.id}`);
    const text = sources[record.id];
    if (Buffer.byteLength(text) !== record.bytes || crypto.createHash('sha256').update(text).digest('hex') !== record.sha256) {
      throw new Error(`Source snapshot integrity mismatch: ${record.id}`);
    }
  }
  return { catalog, sources, indexes };
}

export function getRecord(knowledge, collection, id) {
  const index = knowledge.indexes.get(collection);
  if (!index) throw new LookupError(`Unknown collection: ${collection}`);
  const record = index.get(id);
  if (!record) throw new LookupError(`Unknown ${collection} ID: ${id}. Use list_records to discover exact IDs.`);
  return record;
}

const uri = (collection, id) => `virtari://record/${collection}/${encodeURIComponent(id)}`;
function summarize(collection, record) {
  const keys = {
    packages: ['id', 'name', 'version', 'category', 'description', 'skill'],
    sections: ['id', 'name', 'description', 'skill'],
    tokens: ['id', 'name', 'value', 'selector', 'conditions', 'category', 'sourceId', 'line'],
    utilities: ['id', 'className', 'category', 'declarations', 'breakpoint', 'condition', 'sourceId'],
    examples: ['id', 'title', 'page', 'packageIds', 'sourceId', 'startLine', 'endLine'],
    sources: ['id', 'sha256', 'bytes', 'kind'],
    rules: ['id', 'name', 'area', 'checkedBy', 'automatic', 'failsOn', 'doInstead'],
    modes: ['id', 'name', 'separatesBy', 'useFor', 'never', 'react', 'reactNative'],
    motion: ['id', 'kind', 'value', 'use', 'pairWith', 'reactNative'],
    icons: ['id', 'style', 'keywords'],
    charts: ['id', 'kind', 'name', 'value', 'packageId', 'platform'],
    skills: ['id', 'description', 'area', 'kind', 'packageId', 'sectionId'],
  }[collection];
  return { ...Object.fromEntries(keys.filter(key => Object.hasOwn(record, key) && record[key] != null).map(key => [key, record[key]])), uri: uri(collection, record.id) };
}

// Shared CSS and helpers under packages/ are what the React packages are built on, so they count for both.
const pathPlatforms = id => id.startsWith('native/') ? ['react-native'] : /^(packages\/react-|apps\/docs\/)/u.test(id) ? ['react'] : id.startsWith('packages/') ? ['web', 'react'] : [];

/**
 * The platforms a record belongs to: its own `platform` (packages, chart components) or `area`
 * (rules, skills), otherwise where its source lives, the packages it shows and the platforms it
 * describes. null when nothing in the record says.
 */
export function recordPlatforms(knowledge, collection, record) {
  if (record.platform) return [record.platform];
  if (record.area) return record.area === 'all' ? PLATFORMS : [record.area];
  const found = new Set();
  const paths = [record.sourceId, ...(record.sourceIds ?? []), ...(record.sourcePaths ?? []), ...(collection === 'sources' ? [record.id] : [])];
  for (const id of paths) if (typeof id === 'string') for (const platform of pathPlatforms(id)) found.add(platform);
  for (const id of record.packageIds ?? []) {
    const platform = knowledge.indexes.get('packages').get(id)?.platform;
    if (platform) found.add(platform);
  }
  // Surface modes and motion roles say how they are written on each platform.
  if (typeof record.react === 'string') found.add('react').add('web');
  if (typeof record.reactNative === 'string') found.add('react-native');
  return found.size ? [...found] : null;
}

export function listRecords(knowledge, { collection, query, category, packageId, platform, offset = 0, limit = 20 }) {
  let records = [...knowledge.indexes.get(collection)?.values() ?? []];
  if (!knowledge.indexes.has(collection)) throw new LookupError(`Unknown collection: ${collection}`);
  if (packageId) {
    const pkg = getRecord(knowledge, 'packages', packageId);
    const packageSources = new Set(pkg.sourceIds);
    records = records.filter(record => collection === 'packages' ? record.id === packageId
      : collection === 'sources' ? packageSources.has(record.id)
        : collection === 'examples' ? record.packageIds.includes(packageId)
          : collection === 'sections' ? record.sourcePaths.some(source => pkg.sourceIds.some(id => id === source || id.startsWith(source + '/')))
            : collection === 'skills' || collection === 'charts' ? record.packageId === packageId
              : packageSources.has(record.sourceId));
  }
  let note;
  if (platform) {
    const all = records.length;
    let unknown = 0;
    records = records.filter(record => {
      const platforms = recordPlatforms(knowledge, collection, record);
      if (!platforms) unknown += 1;
      return !platforms || platforms.includes(platform);
    });
    // A filter that cannot judge a record keeps it and says so, instead of answering with nothing.
    if (all && unknown === all) note = `No ${collection} record names a platform, so the platform filter was not applied and all ${all} are listed.`;
    else if (unknown) note = `${unknown} of these ${collection} records name no platform and are listed for every platform.`;
    else if (all && !records.length) note = `No ${collection} record belongs to ${platform}. They belong to: ${[...new Set([...knowledge.indexes.get(collection).values()].flatMap(record => recordPlatforms(knowledge, collection, record) ?? []))].sort().join(', ')}.`;
  }
  if (category) records = records.filter(record => record.category === category);
  if (query?.trim()) {
    const terms = query.toLowerCase().trim().split(/\s+/u);
    records = records.filter(record => {
      // Search reference metadata, never send every example body just to discover a match.
      const { code, imports, body, ...metadata } = record;
      const haystack = JSON.stringify(metadata).toLowerCase();
      return terms.every(term => haystack.includes(term));
    });
  }
  if (query?.trim()) {
    // Closest names first: the exact ID or name, then one that starts with the query, then one that contains it.
    const plain = value => value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const wanted = plain(query);
    const names = record => [record.id, record.name, record.className].filter(value => typeof value === 'string').flatMap(value => [plain(value), plain(value.replace(/^Icon/u, ''))]);
    const rank = record => { const own = names(record); return !wanted ? 3 : own.includes(wanted) ? 0 : own.some(name => name.startsWith(wanted)) ? 1 : own.some(name => name.includes(wanted)) ? 2 : 3; };
    const ranks = new Map(records.map(record => [record, rank(record)]));
    records.sort((a, b) => ranks.get(a) - ranks.get(b));
  }
  const items = records.slice(offset, offset + limit).map(record => summarize(collection, record));
  const nextOffset = offset + items.length < records.length ? offset + items.length : null;
  return { collection, total: records.length, offset, limit, nextOffset, items, ...(note ? { note } : {}) };
}

export function readSource(knowledge, { id, offset = 0, length = 12000 }) {
  const record = getRecord(knowledge, 'sources', id);
  const source = knowledge.sources[record.id];
  const text = source.slice(offset, offset + length);
  return { id, sha256: record.sha256, units: 'UTF-16 code units; LF-normalized text', total: source.length, offset, length: text.length, nextOffset: offset + text.length < source.length ? offset + text.length : null, text };
}

const START = {
  react: { skill: 'virtari-design-system', check: 'Call check_code with the files you wrote, or run `virtari check` in the project. Work is done when there are no findings.' },
  'react-native': { skill: 'virtari-react-native', check: 'Call check_code with platform "react-native" and the files you wrote, or run `node src/virtari/ai/virtari-native-check.mjs` in the project. Work is done when there are no findings and the screen was looked at.', unchecked: 'This snapshot has no React Native checker. Run `node src/virtari/ai/virtari-native-check.mjs` in the project, or compare the code with every react-native rule by hand.' },
  'design-file': { skill: 'virtari-design-file', check: 'In the design tool run design.audit on every edited page and fix every high finding; check that no two layers overlap.' },
};

/** Everything an agent needs before its first edit in one area: the area skill, its rules and the other skills on offer. */
export function getStarted(knowledge, area, { nativeCheck = true } = {}) {
  if (!Object.hasOwn(START, area)) throw new LookupError(`Unknown area: ${area}. Use one of ${AREAS.join(', ')}.`);
  const { catalog, indexes } = knowledge;
  const skill = indexes.get('skills').get(START[area].skill) ?? null;
  const rules = catalog.rules.filter(rule => rule.area === area || rule.area === 'all').map(rule => summarize('rules', rule));
  const skills = catalog.skills.filter(record => (record.area === area || record.area === 'all') && record.kind !== 'package' && record.id !== skill?.id && record.id !== START.react.skill).map(record => summarize('skills', record));
  const packagePlatform = area === 'design-file' ? null : area;
  return {
    area,
    available: Boolean(skill),
    skillId: skill?.id ?? null,
    instructions: skill?.body ?? `This snapshot holds no ${area} skill yet. Use list_records to see what exists for it.`,
    check: area === 'react-native' && !nativeCheck ? START[area].unchecked : START[area].check,
    rules,
    skills,
    packages: packagePlatform ? catalog.packages.filter(pkg => pkg.platform === packagePlatform).map(pkg => ({ id: pkg.id, description: pkg.description })) : [],
    surfaceModes: catalog.modes.map(mode => ({ id: mode.id, separatesBy: mode.separatesBy, useFor: mode.useFor })),
    componentDecisions: indexes.get('skills').has('virtari-component-decisions') ? 'Before choosing, creating, wrapping or editing a component, read get_record(collection "skills", id "virtari-component-decisions"): the choice table, the ladder from use to create, the edit rules and the class rules.' : null,
    next: 'Read one focused skill with get_record(collection "skills"), a component with get_record(collection "packages"), and exact names with list_records on tokens, utilities, icons, motion, modes and charts.',
  };
}

export function catalogSummary(knowledge) {
  return {
    areas: Object.fromEntries(AREAS.map(area => [area, { startSkill: START[area].skill, available: knowledge.indexes.get('skills').has(START[area].skill), rules: knowledge.catalog.rules.filter(rule => rule.area === area).length }])),
    platforms: Object.fromEntries(PLATFORMS.map(platform => [platform, knowledge.catalog.packages.filter(pkg => pkg.platform === platform).length])),
    schemaVersion: knowledge.catalog.schemaVersion,
    collections: Object.fromEntries(COLLECTIONS.map(collection => [collection, knowledge.catalog[collection].length])),
    categories: Object.fromEntries(['packages', 'tokens', 'utilities'].map(collection => [collection, [...new Set(knowledge.catalog[collection].map(record => record.category))].sort()])),
    limits: LIMITS,
    workflow: 'Call get_started for the area you work in. Search with list_records, read exact metadata with get_record, then read_source for implementation context. Follow nextOffset until null. Check React, CSS and React Native code with check_code before reporting work as done. Extracted examples may require page helpers. All IDs are catalog IDs, never arbitrary filesystem paths.',
    resourceTemplates: { record: 'virtari://record/{collection}/{id}', source: 'virtari://source/{id}/{offset}/{length}', skill: 'virtari://skill/{id}' },
    uriEncoding: 'Encode each ID with encodeURIComponent when inserting it into a resource URI.',
  };
}

/** The checker's inventory, rebuilt from the snapshot: stylesheet sources plus the generated utility classes. */
export function buildInventory(knowledge, inventoryFromStyles) {
  const stylesheets = knowledge.catalog.sources.filter(record => record.kind === 'css' && record.id.startsWith('packages/')).map(record => knowledge.sources[record.id]);
  const inventory = inventoryFromStyles(stylesheets);
  for (const utility of knowledge.catalog.utilities) {
    inventory.classes.add(utility.className);
    if (/^(?:[a-z0-9]+:)?vds-u-/.test(utility.className)) inventory.utilities.add(utility.className);
  }
  return inventory;
}

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { LookupError } from './knowledge.mjs';

const TOKEN_SOURCES = 'native/packages/native-tokens/src/';

/**
 * The React Native design-rule check, when the snapshot was built with the
 * native workspace. Its checker reads files, so the text is written to a
 * private temporary directory that is removed before the call returns.
 */
export async function loadNativeCheck(knowledge, directory) {
  const file = new URL('virtari-native-check.mjs', directory);
  const tokens = Object.keys(knowledge.sources).filter(id => id.startsWith(TOKEN_SOURCES) && !id.slice(TOKEN_SOURCES.length).includes('/'));
  if (!fs.existsSync(file) || !tokens.length) return null;
  const checker = await import(file.href);
  try { checker.loadTypeScript(os.tmpdir()); } catch { return null; }
  const rules = Object.keys(checker.RULES).length;

  const check = ({ files, sourceOwned, allow }) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'virtari-check-'));
    try {
      fs.mkdirSync(path.join(root, 'tokens'));
      for (const id of tokens) fs.writeFileSync(path.join(root, 'tokens', path.basename(id)), knowledge.sources[id]);
      if (sourceOwned) fs.writeFileSync(path.join(root, 'virtari.json'), JSON.stringify({ target: 'virtari' }));
      const names = new Map();
      const paths = files.map((entry, index) => {
        // Only the last name reaches the disk, in a directory of its own, so a path can never leave the temporary root.
        const base = entry.path.split(/[\\/]/u).pop().replace(/[^\w.-]/gu, '_') || 'file';
        const relative = `app/${index}/${base}`;
        fs.mkdirSync(path.join(root, 'app', String(index)), { recursive: true });
        fs.writeFileSync(path.join(root, relative), entry.text);
        names.set(relative, entry.path);
        return relative;
      });
      const outcome = checker.runCheck({ cwd: root, paths, inventory: ['tokens'], allow });
      const rename = record => ({ ...record, file: names.get(record.file) ?? record.file });
      const notices = outcome.notices.map(notice => [...names].reduce((text, [relative, original]) => text.replace(relative, original), notice));
      return { ok: outcome.ok, files: outcome.files, findings: outcome.findings.map(rename), allowed: outcome.allowed.map(rename), notices, inventory: { tokens: outcome.inventory.tokens, utilities: 0 } };
    } catch (error) {
      if (error?.isUserError) throw new LookupError(error.message);
      throw error;
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  };
  return { rules, check };
}

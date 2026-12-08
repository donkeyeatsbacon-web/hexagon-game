#!/usr/bin/env node
/*
 * One-off: give every entry in approved-names.json the piece layout it was submitted with, so
 * the game's "Named Solutions" gallery can draw it. Older approvals stored only the name; the
 * layout is still in the JSON block of the GitHub issue each entry records.
 *
 *   node scripts/backfill-approved-layouts.mjs    # rewrites approved-names.json in place
 *
 * Uses your authenticated `gh` CLI. Entries that already have a layout are left alone.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { compactLayout, boardOf } from '../approved-layout.mjs';

const OWNER = 'donkeyeatsbacon-web', REPO = 'hexagon-game';
const FILE = new URL('../approved-names.json', import.meta.url);

const data = JSON.parse(readFileSync(FILE, 'utf8'));
let added = 0, missing = [];
for (const [id, entry] of Object.entries(data)) {
  if (entry.layout) continue;
  if (!entry.issue) { missing.push(`${id} (no issue recorded)`); continue; }
  const body = execFileSync('gh', ['api', `repos/${OWNER}/${REPO}/issues/${entry.issue}`, '--jq', '.body'],
    { encoding: 'utf8' });
  const m = body.match(/```json\s*([\s\S]*?)```/);
  let p = null; try { p = m && JSON.parse(m[1].trim()); } catch {}
  // An id may differ from the issue's: early ids were re-keyed to rotation-independent ones.
  // The layout is still the same solution, so it is kept (the game re-checks it on load).
  if (!p || !Array.isArray(p.layout)) { missing.push(`${id} (issue #${entry.issue} has no matching layout)`); continue; }
  entry.board = boardOf(p);
  entry.layout = compactLayout(p.layout);
  added++;
}
writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
console.log(`Added layouts to ${added} entr${added === 1 ? 'y' : 'ies'}.`);
if (missing.length) console.log('Could not fill:\n  ' + missing.join('\n  '));

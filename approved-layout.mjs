/*
 * How an approved solution's layout is stored in approved-names.json, shared by hexnames
 * (approve-names.mjs) and the backfill script. admin.html carries its own copy of these two
 * functions, since it runs in the browser without modules — keep them in step.
 *
 * The layout is kept compact — piece id -> "q,r q,r …" — because every player downloads the
 * whole file. Colours are left out: the game already knows each piece's colour.
 */
export function compactLayout(layout) {
  const out = {};
  for (const pc of layout || []) {
    if (!pc || !pc.id || !Array.isArray(pc.cells)) continue;
    out[pc.id] = pc.cells.map(c => c[0] + ',' + c[1]).join(' ');
  }
  return out;
}
// The Worker sends `board` on newer submissions; older ones predate the small board.
export function boardOf(p) {
  if (p && p.board) return p.board;
  return Array.isArray(p && p.layout) && p.layout.length === 9 ? 'small' : 'classic';
}

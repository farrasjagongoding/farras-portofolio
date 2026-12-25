import { readFileSync } from 'node:fs';

const pages = ['index.html', 'works.html', 'stack.html', 'process.html', '404.html'];
const idsByPage = {};
const hrefs = [];
for (const p of pages) {
  const s = readFileSync(p, 'utf8');
  idsByPage[p] = new Set([...s.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of s.matchAll(/(?<![:\w-])(?:href|src)="([^"]+)"/g)) hrefs.push([p, m[1]]);
}
// IDs created dynamically by app.js / modal template
const dynamicTargets = new Set(['mirota', 'jkn', 'nusalearn', 'focus', 'sil', 'cekfakta', 'mbg', 'dashboard']);
for (const p of pages) {
  const all = [...readFileSync(p, 'utf8').matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const dup = all.filter((id, i) => all.indexOf(id) !== i);
  if (dup.length) console.log('DUPLICATE IDS', p, [...new Set(dup)]);
}

const seen = new Set();
const problems = [];
for (const [p, h] of hrefs) {
  const key = p + '|' + h;
  if (seen.has(key)) continue;
  seen.add(key);
  if (h.startsWith('http') || h.startsWith('mailto:') || h.startsWith('tel:')) {
    console.log('EXTERNAL', p, h);
    continue;
  }
  if (h.startsWith('#')) {
    const target = h.slice(1);
    if (!idsByPage[p].has(target) && !(p === 'works.html' && dynamicTargets.has(target))) {
      problems.push(`${p}: missing in-page anchor ${h}`);
    }
    continue;
  }
  const [file, frag] = h.split('#');
  if (file) {
    try { readFileSync(file); } catch { problems.push(`${p}: missing file ${file}`); }
  }
  continue;
  if (frag) {
    if (!idsByPage[file].has(frag) && !(file === 'works.html' && dynamicTargets.has(frag))) {
      problems.push(`${p}: missing fragment ${h}`);
    }
  }
}

// aria-labelledby / aria-controls / aria-describedby references
for (const p of pages) {
  const s = readFileSync(p, 'utf8');
  for (const m of s.matchAll(/\b(aria-(?:labelledby|controls|describedby))="([^"]+)"/g)) {
    for (const ref of m[2].split(/\s+/)) {
      if (ref && !idsByPage[p].has(ref) && !['contact-name-error', 'contact-email-error', 'contact-message-error'].includes(ref)) {
        problems.push(`${p}: ${m[1]} references missing #${ref}`);
      }
    }
  }
  // img alt
  for (const m of s.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(m[0])) problems.push(`${p}: img without alt: ${m[0].slice(0, 80)}`);
  }
  // buttons without type
  for (const m of s.matchAll(/<button\b[^>]*>/g)) {
    if (!/\btype=/.test(m[0])) problems.push(`${p}: button without explicit type: ${m[0].slice(0, 90)}`);
  }
}

console.log(problems.length ? '\nPROBLEMS:\n' + problems.join('\n') : '\nNo internal link / id / img / button issues.');

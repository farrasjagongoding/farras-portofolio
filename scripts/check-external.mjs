import { readFileSync, readdirSync } from 'node:fs';

const files = ['src/app.js', ...readdirSync('.').filter((f) => f.endsWith('.html'))];
const text = files.map((f) => readFileSync(f, 'utf8')).join('\n');
const urls = [...new Set(text.match(/https?:\/\/[^'"\s<>`)\]]+/g) || [])];
for (const url of urls) {
  let result = '';
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (portfolio link check)' } });
    result = `${res.status} ${res.statusText} → ${res.url}`;
    await res.body?.cancel().catch(() => {});
  } catch (err) {
    result = `ERROR ${err.message}`;
  }
  console.log(result.padEnd(95), url);
}

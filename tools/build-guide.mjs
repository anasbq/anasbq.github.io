#!/usr/bin/env node
// Builds the perovskite guide: content/guide/*.md -> guide/*.html, using the article template.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const R = require('../ar/admin/render.js');
try { R.setKatex(require('katex')); require('katex/dist/contrib/mhchem.js'); } catch { console.warn('KaTeX not installed: equations will show as code'); }
const root = new URL('../', import.meta.url);
const list = [];
const page = (a) => R.articleHtml(a)
  .replaceAll(`${R.SITE}/articles/${a.slug}.html`, `${R.SITE}/guide/${a.slug}.html`)
  .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex">');
fs.mkdirSync(new URL('guide/', root), { recursive: true });
for (const f of fs.readdirSync(new URL('content/guide/', root)).sort()) {
  const [, head, body] = fs.readFileSync(new URL('content/guide/' + f, root), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const m = Object.fromEntries(head.split('\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i), l.slice(i + 1).trim().replace(/^"|"$/g, '')]; }));
  const a = { ...m, lang: 'ar', dateObj: new Date(m.date), body };
  fs.writeFileSync(new URL(`guide/${a.slug}.html`, root), page(a));
  list.push(a);
}
fs.writeFileSync(new URL('guide/index.html', root), page({
  title: 'دليل البيروفسكايت', summary: 'عشر صفحات قصيرة، من الضوء إلى السطح.', lang: 'ar', slug: 'index', dateObj: new Date('2026-12-24'),
  body: list.map((a, i) => `${i + 1}. [${a.title}](${a.slug}.html)`).join('\n'),
}));
console.log(`built ${list.length} pages + index`);

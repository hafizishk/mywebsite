// SPL app feeds (Hafiz, 21 Dec): every 12 hours (.github/workflows/spl-feeds.yml) this reads the league's own public pages
// and writes what the app shows beside the office's own news:
//   spl/instagram.json + spl/assets/instagram/<code>.jpg  the six latest posts on @sgpremierleague (Instagram's public
//                                                        embed of the account), shown as "On Instagram"
//   spl/news-feed.json + spl/assets/news/sg/<slug>.jpg   the 12 latest stories on spl.sg/news, title, date, photo and text
// A part that fails keeps what it wrote last time. Until FAS connects its Instagram account to the app (January), this is how
// the posts stay current. Run by hand: node tools/spl-feeds.mjs  (needs playwright and its Chromium).
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.env.SPL_ROOT || path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'spl');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const log = (...a) => console.log(...a);
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
// writes only when the posts or stories changed (the time stamp alone is not a change, so no empty publishes)
const writeIfChanged = (f, data) => { const old = readJson(f), strip = o => JSON.stringify(Object.assign({}, o, { at: '' }));
  if (old && strip(old) === strip(data)) return false; fs.writeFileSync(f, JSON.stringify(data, null, 1) + '\n'); return true; };
async function download(url, file) {
  const r = await fetch(url, { headers: { 'User-Agent': UA } }); if (!r.ok) throw new Error(`${r.status} ${url}`);
  const buf = Buffer.from(await r.arrayBuffer()); if (buf.length < 2000 || buf.length > 3_000_000) throw new Error(`odd size ${buf.length} ${url}`);
  fs.writeFileSync(file, buf);
}

async function instagram(browser) {
  const dir = path.join(ROOT, 'assets', 'instagram'); fs.mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36' });
  const page = await ctx.newPage();
  await page.goto('https://www.instagram.com/sgpremierleague/embed/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(3000);
  const sel = () => [...document.querySelectorAll('img')].filter(i => /t51\.\d+-15/.test(i.src));
  const tiles = await page.evaluate(`(${sel})().map(i => { let t = i; for (let d = 0; d < 4; d++) t = t.parentElement; const lab = [...t.querySelectorAll('svg')].map(s => s.getAttribute('aria-label') || '').join(' ');
    return { src: i.src, cap: (i.alt || '').split('\\n')[0].trim().slice(0, 140), kind: /carousel/i.test(lab) ? 'carousel' : /video|clip|reel/i.test(lab) ? 'reel' : 'post' }; })`);
  if (tiles.length < 3) throw new Error('Instagram showed ' + tiles.length + ' posts');
  const out = [];
  for (let k = 0; k < Math.min(6, tiles.length); k++) {
    const [pop] = await Promise.all([ctx.waitForEvent('page', { timeout: 10000 }).catch(() => null), page.evaluate(`(${sel})()[${k}].click()`)]);
    let url = pop ? pop.url() : ''; if (pop) { await pop.waitForLoadState('domcontentloaded', { timeout: 10000 }).catch(() => {}); url = pop.url(); await pop.close(); }
    const m = /\/(?:p|reel)\/([A-Za-z0-9_-]{5,40})/.exec(decodeURIComponent(url)); if (!m) continue;
    const code = m[1], file = path.join(dir, code + '.jpg');
    if (!fs.existsSync(file)) await download(tiles[k].src, file);
    out.push({ code, kind: tiles[k].kind, cap: tiles[k].cap });
  }
  await ctx.close();
  if (out.length < 3) throw new Error('only ' + out.length + ' post links found');
  const keep = new Set(out.map(x => x.code + '.jpg')); fs.readdirSync(dir).forEach(f => { if (!keep.has(f)) fs.unlinkSync(path.join(dir, f)); });
  log('instagram:', out.map(x => x.code + ':' + x.kind).join(' '), writeIfChanged(path.join(ROOT, 'instagram.json'), { at: new Date().toISOString(), account: 'sgpremierleague', posts: out }) ? '(changed)' : '(same)');
}

const tagOf = t => /roundup/i.test(t) ? 'Roundup' : /matchweek \d+:/i.test(t) ? 'Preview' : /review|lessons/i.test(t) ? 'Review' : 'News';
async function news(browser) {
  const dir = path.join(ROOT, 'assets', 'news', 'sg'); fs.mkdirSync(dir, { recursive: true });
  const old = (readJson(path.join(ROOT, 'news-feed.json')) || {}).stories || [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, userAgent: UA }); const page = await ctx.newPage();
  await page.goto('https://spl.sg/news/', { waitUntil: 'domcontentloaded', timeout: 60000 }); await page.waitForTimeout(6000);
  const links = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="https://spl.sg/news/"]').values()].map(a => a.href.split('#')[0]))]
    .filter(u => /^https:\/\/spl\.sg\/news\/[a-z0-9-]{8,}\/$/.test(u)));
  if (links.length < 3) throw new Error('spl.sg listed ' + links.length + ' stories');
  const out = [];
  for (const url of links.slice(0, 12)) {
    const slug = url.split('/').filter(Boolean).pop(), had = old.find(x => x.slug === slug);
    if (had && fs.existsSync(path.join(dir, slug + '.jpg'))) { out.push(had); continue; }
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); await page.waitForTimeout(4000);
    const a = await page.evaluate(() => {
      const title = document.title.replace(/\s+[–-]\s+Singapore Premier League\s*$/, '').trim();
      const date = (document.querySelector('[data-widget_type="post-info.default"]') || {}).innerText || '';
      const fi = document.querySelector('[data-widget_type="theme-post-featured-image.default"] img');
      const body = document.querySelector('[data-widget_type="theme-post-content.default"]');
      const paras = body ? [...body.querySelectorAll('p, h2, h3, h4, li')].map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(t => t.length > 1) : [];
      return { title, date: date.trim(), img: fi ? (fi.currentSrc || fi.src) : '', paras };
    });
    const d = new Date(a.date.split('\n')[0].replace(',', '') + ' 12:00 UTC'); if (!a.title || !a.paras.length || isNaN(d)) { log('skipped', slug); continue; }
    if (a.img && /^https:\/\/spl\.sg\/wp-content\/uploads\//.test(a.img)) { try { await download(a.img, path.join(dir, slug + '.jpg')); } catch (e) { log('photo', slug, e.message); } }
    const lead = a.paras.find(p => p.length > 60) || '';
    out.push({ slug, url, tag: tagOf(a.title), date: d.toISOString().slice(0, 10), title: a.title.slice(0, 160), dek: lead.replace(/^[A-Z ,]+\d{1,2} [A-Z]+\s*[–-]\s*/, '').slice(0, 220),
      body: a.paras.join('\n\n').slice(0, 20000), img: fs.existsSync(path.join(dir, slug + '.jpg')) ? `assets/news/sg/${slug}.jpg` : '' });
  }
  await ctx.close();
  if (out.length < 3) throw new Error('only ' + out.length + ' stories read');
  const keep = new Set(out.map(x => x.slug + '.jpg')); fs.readdirSync(dir).forEach(f => { if (!keep.has(f)) fs.unlinkSync(path.join(dir, f)); });
  log('news:', out.length, 'stories, newest', out[0].date, out[0].title, writeIfChanged(path.join(ROOT, 'news-feed.json'), { at: new Date().toISOString(), source: 'spl.sg/news', stories: out }) ? '(changed)' : '(same)');
}

const browser = await chromium.launch();
let failed = 0;
for (const [name, fn] of [['instagram', instagram], ['news', news]]) { try { await fn(browser); } catch (e) { failed++; log(name, 'failed, kept the last copy:', e.message); } }
await browser.close();
process.exit(failed === 2 ? 1 : 0);

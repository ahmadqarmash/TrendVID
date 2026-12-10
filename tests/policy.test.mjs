/**
 * Revenue/compliance guard. YouTube API Services Developer Policies III.G.1.d: no ads, sponsorships
 * or promotions on a page that shows YouTube API data. These tests fail the build if that ever
 * regresses - including after real affiliate links are configured.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ADSTERRA, AFFILIATES, HOUSE_AD } from '../src/config.js';
import { TOOLS } from '../src/tools.js';
import { fakeYouTube, get, memoryKV } from './helpers.mjs';

// Pretend every affiliate program has a real link, so the guard is tested at full exposure.
for (const a of AFFILIATES) a.url = `https://partner.example.org/${a.id}?ref=trendvid`;
const AFFILIATE_HOST = 'partner.example.org';

// Adsterra is configured for real, so these guards run against exactly what ships. The host is
// read from config rather than hard-coded: Adsterra rotates its loader domain.
// The house ad is configured for real as well, so every guard below runs against exactly what
// ships. Its host comes from config rather than a literal, so pointing the card at a different
// site can never quietly disarm the trending-page guard.
const HOUSE_HOST = new URL(HOUSE_AD.url).host;

const ADSTERRA_HOST = new URL(ADSTERRA.banner.src).host;
const ADSTERRA_NATIVE_HOST = new URL(ADSTERRA.native.src).host;

// The home page is the trending view, so it belongs here too.
const TRENDING_PATHS = ['/ar/', '/en/', '/ar/trending/sa/', '/en/trending/eg/music/', '/en/trending/us/gaming/'];
const AD_PATHS = ['/ar/tools/', '/en/tools/', ...TOOLS.map((t) => `/en/tools/${t.slug}/`), '/ar/about/'];

test('trending pages (YouTube data) never render ads or affiliate links', async () => {
  const { fetchImpl } = fakeYouTube();
  for (const path of TRENDING_PATHS) {
    const { res, body } = await get(path, { env: { TRENDING: memoryKV(), YOUTUBE_API_KEY: 'test' }, fetchImpl });
    assert.equal(res.status, 200, path);
    assert.ok(!body.includes('adsbygoogle'), `${path} contains an ad`);
    assert.ok(!body.includes(ADSTERRA_HOST), `${path} contains an Adsterra banner`);
    assert.ok(!body.includes('atOptions'), `${path} contains an Adsterra banner`);
    assert.ok(!body.includes(ADSTERRA_NATIVE_HOST), `${path} contains an Adsterra native unit`);
    // A house ad is a promotion, which III.G.1.d bans here just as it bans a paid ad.
    assert.ok(!body.includes(HOUSE_HOST), `${path} promotes the owner's other site`);
    assert.ok(!body.includes('data-house'), `${path} promotes the owner's other site`);
    assert.ok(!body.includes('house-bar'), `${path} carries the sticky house bar`);
    assert.ok(!body.includes('has-house-bar'), `${path} reserves room for the sticky house bar`);
    assert.ok(!body.includes(AFFILIATE_HOST), `${path} contains an affiliate link`);
    assert.ok(!body.includes('data-affiliate'), `${path} contains an affiliate block`);
  }
});

test('a trending country page really does contain YouTube data (so the guard above is meaningful)', async () => {
  const { fetchImpl } = fakeYouTube();
  const { body } = await get('/en/trending/sa/', { env: { TRENDING: memoryKV(), YOUTUBE_API_KEY: 'test' }, fetchImpl });
  assert.match(body, /data-play="aaa"/);
  assert.match(body, /Video aaa/);
});

test('the home page shows YouTube data too (so it must stay ad-free)', async () => {
  const { fetchImpl } = fakeYouTube();
  const { body } = await get('/ar/', { env: { TRENDING: memoryKV(), YOUTUBE_API_KEY: 'test' }, fetchImpl, cf: { country: 'SA' } });
  assert.match(body, /data-play="aaa"/);
  assert.ok(!body.includes('adsbygoogle'));
  assert.ok(!body.includes('atOptions'));
  assert.ok(!body.includes(ADSTERRA_NATIVE_HOST));
});

test('tool and about pages carry the ad script and an ad unit', async () => {
  for (const path of AD_PATHS) {
    const { body } = await get(path);
    assert.match(body, /pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/, path);
    assert.match(body, /<ins class="adsbygoogle"/, path);
  }
});

test('tool and about pages carry the Adsterra native unit', async () => {
  for (const path of AD_PATHS) {
    const { body } = await get(path);
    assert.ok(body.includes(ADSTERRA.native.src), path);
    assert.ok(body.includes(`<div id="${ADSTERRA.native.containerId}"></div>`), path);
  }
});

test('a tool page carries an Adsterra banner, with atOptions ahead of its loader', async () => {
  const { body } = await get('/en/tools/title-checker/');
  const options = body.indexOf('window.atOptions');
  const loader = body.indexOf(ADSTERRA.banner.src);
  assert.ok(options > -1, 'no atOptions block');
  assert.ok(loader > options, 'the loader must come after the atOptions it reads');
  assert.ok(body.includes(ADSTERRA.banner.key), 'the key must reach atOptions');
  // The loader must stay synchronous and un-deferred, or its document.write() would blank the
  // page; data-cfasync="false" stops Cloudflare Rocket Loader from deferring it behind our back.
  const tag = body.slice(loader - 120, loader + 10);
  assert.ok(!/\basync\b|\bdefer\b/.test(tag), `loader must not be async/defer: ${tag}`);
  assert.ok(tag.includes('data-cfasync="false"'), `loader needs data-cfasync="false": ${tag}`);
});

test('a bad or half-pasted Adsterra value renders nothing instead of raw markup', async () => {
  const good = ADSTERRA.banner.src;
  ADSTERRA.banner.src = 'https://evil.example/x"></script><script>alert(1)</script>';
  const { body } = await get('/en/tools/title-checker/');
  ADSTERRA.banner.src = good;
  assert.ok(!body.includes('alert(1)'));
  assert.ok(!body.includes('evil.example'));
});

test('the house ad appears on ad pages, labelled and not passed off as editorial', async () => {
  for (const path of AD_PATHS) {
    const { body } = await get(path);
    assert.ok(body.includes(HOUSE_AD.url), path);
    assert.match(body, /data-house="[a-z-]+"/, path);
  }
  const { body } = await get('/en/tools/title-checker/');
  assert.match(body, /<aside class="house-ad"[^>]*>\s*<span class="ad-label">Our other site · Khetabi<\/span>/);
  assert.match(body, /rel="noopener"/);
});

test('every house-ad creative is complete in both languages and free of placeholders', () => {
  assert.ok(HOUSE_AD.creatives.length > 1, 'write more than one creative so the card can vary');
  const ids = HOUSE_AD.creatives.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length, 'creative ids must be unique - GA4 groups clicks by them');
  for (const c of HOUSE_AD.creatives) {
    assert.match(c.id, /^[a-z][a-z-]*$/, `creative id ${c.id} must be a plain slug`);
    for (const lang of ['ar', 'en']) {
      for (const field of ['title', 'pitch', 'cta']) {
        const text = c[field]?.[lang];
        assert.ok(text, `creative ${c.id} is missing ${field}.${lang}`);
        assert.ok(!/REPLACE_WITH/.test(text), `creative ${c.id} still holds a placeholder`);
      }
    }
    assert.ok(c.title.ar.length <= 44, `creative ${c.id} headline is too long for the card`);
    assert.ok(c.title.en.length <= 44, `creative ${c.id} headline is too long for the card`);
  }
});

test('creatives are targeted where they fit and stay stable per page', async () => {
  // The card is rendered inside the page, the bar after it, so the first match is the card.
  const creativeOn = async (path) => (await get(path)).body.match(/data-house="([a-z-]+)"/)?.[1];
  assert.equal(await creativeOn('/ar/tools/thumbnail-checker/'), 'cv-free');
  assert.equal(await creativeOn('/en/tools/description-checker/'), 'cv-cover');
  assert.equal(await creativeOn('/ar/tools/earnings-calculator/'), 'quote');
  assert.equal(await creativeOn('/ar/guides/'), 'cv-languages');
  assert.equal(await creativeOn('/en/about/'), 'cv-german');
  // The bar has taken cv-ats, so no card may also be carrying it.
  for (const path of AD_PATHS) assert.notEqual(await creativeOn(path), HOUSE_AD.bar.creative, path);
  // Same page twice must serve the same card, or a cached page and a fresh one would disagree.
  assert.equal(await creativeOn('/en/tools/'), await creativeOn('/en/tools/'));
});

test('the CV angle is what the rotation mostly shows', () => {
  // The CV is the thing people search for, so it should win the untargeted draw by a wide margin.
  const weightOf = (c) => Math.max(1, Math.round(Number(c.weight) || 1));
  const total = HOUSE_AD.creatives.reduce((sum, c) => sum + weightOf(c), 0);
  const cv = HOUSE_AD.creatives.filter((c) => c.id.startsWith('cv-')).reduce((sum, c) => sum + weightOf(c), 0);
  assert.ok(cv / total >= 0.7, `CV creatives hold only ${Math.round((cv / total) * 100)}% of the rotation`);
  // A German CV is a distinct search, so keep a creative that names it.
  assert.ok(HOUSE_AD.creatives.some((c) => /Lebenslauf/.test(c.pitch.en) || /ألمان/.test(c.title.ar)));
});

test('the sticky bar rides on every ad page, dismissible and labelled', async () => {
  for (const path of AD_PATHS) {
    const { body } = await get(path);
    assert.match(body, /<aside class="house-bar"/, path);
    assert.ok(body.includes('data-house-placement="bar"'), path);
    assert.ok(body.includes('data-house-close'), `${path} has no way to dismiss the bar`);
    assert.ok(body.includes('class="has-house-bar"'), `${path} does not reserve room for the bar`);
  }
  const { body } = await get('/ar/tools/');
  // The brand and the "our other site" tag are both on the bar: no reader should mistake it for nav.
  assert.match(body, /house-bar-tag">موقعنا الآخر</);
  assert.match(body, /class="house-bar-link"[^>]*rel="noopener"/);
});

test('the bar and the in-page card never say the same thing on one page', async () => {
  for (const path of AD_PATHS) {
    const { body } = await get(path);
    const ids = [...body.matchAll(/data-house="([a-z-]+)"/g)].map((m) => m[1]);
    assert.equal(ids.length, 2, `${path} should carry exactly one bar and one card`);
    assert.notEqual(ids[0], ids[1], `${path} repeats the same creative twice`);
  }
});

test('the bar is pinned to a creative that exists', () => {
  const ids = HOUSE_AD.creatives.map((c) => c.id);
  assert.ok(ids.includes(HOUSE_AD.bar.creative), `bar.creative "${HOUSE_AD.bar.creative}" is not a creative`);
  // The bar is one line on a phone: keep it to a line.
  assert.ok(HOUSE_AD.bar.text.ar.length <= 60);
  assert.ok(HOUSE_AD.bar.text.en.length <= 60);
});

test('a half-filled creative is skipped rather than rendered broken', async () => {
  const saved = HOUSE_AD.creatives.map((c) => c.pitch);
  for (const c of HOUSE_AD.creatives) c.pitch = { ar: 'REPLACE_WITH_PITCH_AR', en: 'REPLACE_WITH_PITCH_EN' };
  const { body } = await get('/en/tools/title-checker/');
  HOUSE_AD.creatives.forEach((c, i) => { c.pitch = saved[i]; });
  assert.ok(!body.includes('data-house'));
  assert.ok(!body.includes('REPLACE_WITH'));
});

test('Adsterra loaders are https and on the host the dashboard gave us', async () => {
  for (const src of [ADSTERRA.banner.src, ADSTERRA.native.src]) {
    assert.match(src, /^https:\/\//, src);
  }
  assert.equal(ADSTERRA_HOST, ADSTERRA_NATIVE_HOST);
});

test('tool pages show only affiliate programs that fit the tool, marked sponsored', async () => {
  const { body } = await get('/en/tools/thumbnail-checker/');
  const shown = [...body.matchAll(/data-affiliate="([^"]+)"/g)].map((m) => m[1]);
  const expected = AFFILIATES.filter((a) => a.fits.includes('thumbnail-checker')).map((a) => a.id);
  assert.deepEqual(shown.sort(), expected.sort());
  assert.match(body, /rel="sponsored nofollow noopener"/);
});

test('privacy, terms and contact pages carry no ads', async () => {
  for (const path of ['/en/privacy/', '/ar/terms/', '/en/contact/']) {
    const { body } = await get(path);
    assert.ok(!body.includes('adsbygoogle'), path);
    assert.ok(!body.includes('atOptions'), path);
    assert.ok(!body.includes(ADSTERRA_NATIVE_HOST), path);
    assert.ok(!body.includes('data-house'), path);
    assert.ok(!body.includes('house-bar'), path);
  }
});

test('YouTube API Services disclosures are present (Developer Policies III.A)', async () => {
  const privacy = (await get('/en/privacy/')).body;
  assert.match(privacy, /YouTube API Services/);
  assert.match(privacy, /policies\.google\.com\/privacy/);
  const terms = (await get('/en/terms/')).body;
  assert.match(terms, /youtube\.com\/t\/terms/);
  const termsAr = (await get('/ar/terms/')).body;
  assert.match(termsAr, /youtube\.com\/t\/terms/);
});

/**
 * Revenue/compliance guard. YouTube API Services Developer Policies III.G.1.d: no ads, sponsorships
 * or promotions on a page that shows YouTube API data. These tests fail the build if that ever
 * regresses - including after real affiliate links are configured.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ADSTERRA, AFFILIATES } from '../src/config.js';
import { TOOLS } from '../src/tools.js';
import { fakeYouTube, get, memoryKV } from './helpers.mjs';

// Pretend every affiliate program has a real link, so the guard is tested at full exposure.
for (const a of AFFILIATES) a.url = `https://partner.example.org/${a.id}?ref=trendvid`;
const AFFILIATE_HOST = 'partner.example.org';

// Adsterra is configured for real, so these guards run against exactly what ships. The host is
// read from config rather than hard-coded: Adsterra rotates its loader domain.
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

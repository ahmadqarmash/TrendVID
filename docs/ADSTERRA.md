# Adsterra

**Live since 2026-12-10.** Site `trendvid.net` (id `6267189`) is Approved, category *Other*,
adult ads off. Two units, both Active:

| Unit | Name | Id | Where its values live |
| --- | --- | --- | --- |
| Banner 300x250 | `300x250_1` | 32768397 | `ADSTERRA.banner` in `src/config.js` |
| Native Banner | `NativeBanner_1` | 32768396 | `ADSTERRA.native` in `src/config.js` |

Dashboard: <https://beta.publishers.adsterra.com>

## What is wired up, and what is deliberately not

| Format | Status | Why |
| --- | --- | --- |
| Direct Banner (300x250) | ✅ wired | Safe to run next to AdSense. |
| Native Banner | ✅ wired | Safe to run next to AdSense. |
| Social Bar | ❌ not supported | Breaches AdSense program policies. |
| Popunder / Interstitial | ❌ not supported | Breaches AdSense program policies. |

Adsterra pays more for Social Bar and Popunder, but running either on `trendvid.net` risks
AdSense account `pub-7235869092973329`. Do not add them while AdSense is on the site.

Adsterra units follow the same rule as AdSense: they never appear on a page that shows YouTube
data (YouTube API Services Developer Policies III.G.1.d). `tests/policy.test.mjs` fails the build
if that ever regresses.

## 1. Add the site (done)

Added 2026-12-10 and approved immediately - no content review, no waiting. Category *Other*: the
list has no technology or blog option, and the alternatives (Videohosts, Movies, Torrents,
Filehosts) would have placed the site among streaming and file-sharing inventory and drawn those
advertisers to it.

## 2. ads.txt (TODO)

Adsterra shows an `ads.txt` line under the website entry (⋮ menu). Paste it into
`public/ads.txt`, replacing the commented `# adsterra.com, ...` line, and keep the Google line.
Deploy, then confirm <https://trendvid.net/ads.txt> shows both. Adsterra re-checks within ~24h.
Until this is done, the better-paying demand will not bid.

## 3. The units (already created)

Both were created with the website, from the *Add new Website* dialog. Only **Banner** and
**Native Banner** were ticked; Popunder, Social Bar and Smartlink were left off on purpose.

Only one banner size (300x250) is used, everywhere. It fits a 360px phone and a desktop sidebar
alike, so a single unit serves every screen and no impression is ever requested for an ad the
visitor cannot see - Adsterra counts that as invalid traffic.

## 4. The values in `src/config.js`

Open a unit's **GET CODE** in the dashboard. The banner snippet looks like this:

```html
<script>
  atOptions = {
    'key' : '3b08d5a0fe6852fa70654bbe31642dac',
    'format' : 'iframe',
    'height' : 250,
    'width' : 300,
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bauval.org/22/3b08d5a0fe6852fa70654bbe31642dac"></script>
```

`key` goes in `ADSTERRA.banner.key`, and the loader's **whole `src`** in `ADSTERRA.banner.src`.

> **The loader domain rotates.** Adsterra moves it to stay ahead of ad blockers - it is
> `bauval.org` today and was `www.highperformanceformat.com` before. That is why the full URL is
> stored instead of being rebuilt from the key. **If units stop filling, re-copy both snippets**
> from GET CODE; the domain is the first thing to check.

The native snippet looks like this:

```html
<script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/0001fe77ca28e95a208406aa586b2f4f"></script>
<div id="container-0001fe77ca28e95a208406aa586b2f4f"></div>
```

The `src` goes in `ADSTERRA.native.src` and the div's id in `ADSTERRA.native.containerId`.

A value that is not a plain key or an `https://` URL on a real host is rejected and nothing is
rendered, so a half-pasted snippet leaves an empty slot instead of injecting markup.

`data-cfasync="false"` is added to the banner loader by `adsterraSlot()` and is **not optional**:
the site is served from a Cloudflare Worker, and Rocket Loader would otherwise defer the script
so its `document.write()` landed after parsing and blanked the page.

## 5. Ship

```
npm run verify
npx wrangler deploy
```

Then open a tool page (e.g. <https://trendvid.net/ar/tools/earnings-calculator/>) with an ad
blocker off and check that the banner and the native unit both fill. Adsterra's dashboard shows
impressions within ~30 minutes.

## Where the units appear

| Page | AdSense | Adsterra |
| --- | --- | --- |
| Home, trending | — | — |
| Tool page | in-content + sidebar | sidebar banner + native below the FAQ |
| Tools index | in-content | native below the list |
| Guide article | in-content | native below the related guides |
| Guides index | in-content | inline banner |
| About | in-content | native |
| Privacy, terms, contact | — | — |

To move or remove a unit, edit the `adsterraSlot(...)` / `adsterraNative(...)` calls in
`src/views/pages.js`. To switch Adsterra off entirely, set `ADSTERRA.enabled = false`.

## Payouts

Adsterra pays from **$5** (Paxum, Webmoney, crypto) or $100 (wire), twice a month (NET15).
Set the payout method under **Finance > Payment settings** before the first period closes.

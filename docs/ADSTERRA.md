# Adsterra setup (owner steps)

The code is already wired up and shipped. Nothing renders until the three placeholder values in
`src/config.js` are replaced, so this file is the only thing left to do.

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

## 1. Add the site

Adsterra > **Websites** > *Add website*: `https://trendvid.net`, category *Technology / Internet*,
traffic *Mainstream*. Approval is usually same-day. The site must be reachable and have real
content, so it helps to publish the first guides first (see `docs/ROADMAP.md`).

## 2. ads.txt

Adsterra shows an `ads.txt` line under the website entry. Paste it into `public/ads.txt`, replacing
the commented `# adsterra.com, ...` line, and keep the existing Google line. Deploy, then confirm
<https://trendvid.net/ads.txt> shows both. Adsterra re-checks within ~24h.

## 3. Create the three units

In **Websites > (trendvid.net) > Add code**:

1. **Banner**, size **300x250** — name it `trendvid-inline`.
2. **Banner**, size **300x250** — name it `trendvid-side`.
3. **Native Banner** — name it `trendvid-native`.

Keep 300x250 for both banners: it fits a phone and a desktop sidebar, so one unit serves every
screen and no impression is ever requested for an ad the visitor cannot see.

## 4. Paste the values into `src/config.js`

Each banner snippet looks like this:

```html
<script type="text/javascript">
	atOptions = {
		'key' : '1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d',
		'format' : 'iframe',
		'height' : 250,
		'width' : 300,
		'params' : {}
	};
</script>
<script type="text/javascript" src="//www.highperformanceformat.com/1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d/invoke.js"></script>
```

Copy **only the `key`** into `ADSTERRA.banners.inline.key` and `ADSTERRA.banners.side.key`.
The site builds the rest of the snippet itself.

The Native Banner snippet looks like this:

```html
<script async="async" data-cfasync="false" src="//pl12345678.profitableratecpm.com/aa/bb/cc/aabbcc.js"></script>
<div id="container-aabbcc"></div>
```

Copy the `src` into `ADSTERRA.native.src` and the div's id into `ADSTERRA.native.containerId`.

A value that is not a plain key or a `.js` URL is ignored and nothing is rendered, so a bad paste
breaks no page — it just leaves the slot empty.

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

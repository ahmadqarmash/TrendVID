/**
 * TrendVid 4 - central configuration.
 * Everything the owner may need to change lives here. Values are public (they end up in HTML),
 * so never put secrets in this file - the YouTube key is a Worker secret.
 */

export const SITE = {
  name: 'TrendVid',
  url: 'https://trendvid.net', // overridden by the SITE_URL var when set
  contactEmail: 'ahmadgam249@gmail.com',
  defaultLang: 'ar',
  langs: ['ar', 'en'],
  /** Optional community links - leave '' to hide. */
  telegramUrl: '',
};

/**
 * Google AdSense + GA4.
 * Both confirmed as TrendVid's own by the owner (2026-11-03): AdSense pub-7235869092973329, and
 * GA4 G-28Y2VHF39E = stream "trendvid" (https://trendvid.net) in Analytics account 377953657.
 * Ads are only ever rendered on pages without YouTube data (see `adsAllowed` in src/views/layout.js).
 */
export const ADS = {
  enabled: true,
  client: 'ca-pub-7235869092973329',
  slot: '4003830709',
};

/**
 * Adsterra (https://beta.publishers.adsterra.com) - runs alongside AdSense on the same pages.
 * Site "trendvid.net", id 6267189, approved 2026-12-10.
 *
 * Only the two AdSense-safe formats are enabled: Direct Banner and Native Banner. Popunder,
 * Social Bar, Smartlink and Interstitial are deliberately not supported here: they breach AdSense
 * program policies and would put pub-7235869092973329 at risk.
 *
 * `src` is stored whole, exactly as the dashboard's "GET CODE" prints it, rather than rebuilt
 * from the key: Adsterra rotates the loader domain to stay ahead of ad blockers (today it is
 * bauval.org, it used to be www.highperformanceformat.com). If units stop filling, re-copy both
 * snippets - see docs/ADSTERRA.md.
 *
 * Like AdSense, Adsterra units never appear on a page that shows YouTube data
 * (YouTube API Services Developer Policies III.G.1.d) - enforced by tests/policy.test.mjs.
 */
export const ADSTERRA = {
  enabled: true,
  /**
   * Direct Banner, unit "300x250_1" (32768397). One 300x250 unit serves every placement on
   * purpose: the size fits a 360px phone and a desktop sidebar alike, so one creative covers every
   * placement without a second unit to keep in sync.
   */
  banner: {
    key: '3b08d5a0fe6852fa70654bbe31642dac',
    src: 'https://bauval.org/22/3b08d5a0fe6852fa70654bbe31642dac',
    width: 300,
    height: 250,
  },
  /** Native Banner, unit "NativeBanner_1" (32768396). */
  native: {
    src: 'https://bauval.org/21/0001fe77ca28e95a208406aa586b2f4f',
    containerId: 'container-0001fe77ca28e95a208406aa586b2f4f',
  },
};

/**
 * House ad: cards promoting the owner's other site, Khetabi (khetabi.com - Arabic official
 * letters and ATS-ready CVs), drawn in TrendVid's own styling.
 *
 * It is a promotion, so YouTube API Services Developer Policy III.G.1.d applies to it exactly as
 * it does to AdSense and Adsterra: it must never render on a page that shows YouTube data. It
 * therefore rides the same `ads: true` flag, and tests/policy.test.mjs fails the build if it ever
 * reaches the home page or a trending page. That guard protects the YouTube API key itself - lose
 * that and the whole site stops, not just the ad.
 *
 * Nothing renders until `url` is a real https:// address and a creative is complete, so this is
 * safe to ship unconfigured or half-written.
 */
export const HOUSE_AD = {
  enabled: true,
  /** The other site. Must be https://. */
  url: 'https://khetabi.com/',
  brand: { ar: 'خِطَابِي', en: 'Khetabi' },
  /** One letter, drawn as the card's monogram tile. */
  mono: { ar: 'خ', en: 'K' },
  /** Small label above the card, so readers can tell it apart from editorial content. */
  badge: { ar: 'موقعنا الآخر', en: 'Our other site' },
  /**
   * Ad creatives. Several are written so a reader moving through the site does not meet the same
   * card twice, and so GA4 can show which angle actually earns clicks.
   *
   * The CV is what people search for, so five of the eight creatives sell it - the ATS score, the
   * Arabic/English/German versions, the free templates, and the cover letter - and `weight` tilts
   * the rotation towards them. The letter templates stay in the mix because a creator who is about
   * to quit a job needs a resignation letter, and one who lands a sponsorship needs a quotation.
   *
   * `fits` lists the page slots a creative is written for (a tool slug, 'tools', 'guides',
   * 'about', or 'guide:<slug>'). On any other page the creative is chosen by a stable hash of the
   * slot: stable, so one page always serves one card - cacheable, and clicks attribute to a
   * creative instead of averaging across all of them. `weight` repeats a creative in that draw.
   *
   * Every claim here is one khetabi.com makes about itself: a free tier with no credit card, four
   * ATS templates, a live ATS score, Arabic/English/German CVs, a first free cover letter written
   * from a pasted job ad, Word/PDF export, 31 letter templates. Prices are left out on purpose -
   * the site quotes different figures on its Arabic and English pages, and a stale price in an ad
   * is worse than no price at all.
   */
  creatives: [
    {
      id: 'cv-ats',
      weight: 3,
      fits: ['tools', 'title-checker'],
      title: { ar: 'سيرة ذاتية تعدّي فلاتر التوظيف', en: 'A CV the screening software can read' },
      pitch: {
        ar: 'قوالب ATS مجانية بالعربي والإنجليزي، مع تقييم فوري لسيرتك وأنت تكتبها.',
        en: 'Free ATS-ready templates in Arabic and English, scored live as you type.',
      },
      cta: { ar: 'أنشئ سيرتك مجانًا', en: 'Build your CV free' },
    },
    {
      id: 'cv-languages',
      weight: 3,
      fits: ['guides'],
      title: { ar: 'سيرة واحدة بثلاث لغات', en: 'One CV, three languages' },
      pitch: {
        ar: 'اكتب سيرتك مرة واحدة، واحصل عليها بالعربي والإنجليزي والألماني.',
        en: 'Write your CV once and get it in Arabic, English and German.',
      },
      cta: { ar: 'ابدأ مجانًا', en: 'Start free' },
    },
    {
      id: 'cv-german',
      weight: 3,
      fits: ['about'],
      title: { ar: 'بتقدّم على وظيفة في ألمانيا؟', en: 'Applying for a job in Germany?' },
      pitch: {
        ar: 'سيرة ذاتية بالألمانية (Lebenslauf) إلى جانب نسختيك العربية والإنجليزية.',
        en: 'A German Lebenslauf alongside your Arabic and English versions.',
      },
      cta: { ar: 'جهّز سيرتك', en: 'Build your Lebenslauf' },
    },
    {
      id: 'cv-free',
      weight: 3,
      fits: ['thumbnail-checker'],
      title: { ar: '٤ قوالب سيرة ذاتية مجانية', en: '4 free ATS-ready CV templates' },
      pitch: {
        ar: 'متوافقة مع أنظمة التوظيف، وتصدير Word و PDF، بدون بطاقة ائتمانية.',
        en: 'ATS-compatible, exported to Word or PDF, with no credit card.',
      },
      cta: { ar: 'حمّل قالبك', en: 'Get your template' },
    },
    {
      id: 'cv-cover',
      weight: 3,
      fits: ['description-checker'],
      title: { ar: 'رسالة تغطية من إعلان الوظيفة', en: 'A cover letter from the job ad' },
      pitch: {
        ar: 'الصق إعلان الوظيفة، واحصل على رسالة تغطية مكتوبة له. الأولى مجانية.',
        en: 'Paste the job ad and get a cover letter written for it. The first one is free.',
      },
      cta: { ar: 'جرّبها مجانًا', en: 'Try it free' },
    },
    {
      id: 'quote',
      weight: 1,
      fits: ['earnings-calculator'],
      title: { ar: 'وصلتك رعاية؟ ابعث عرض سعر رسمي', en: 'Got a sponsorship? Send a real quote' },
      pitch: {
        ar: 'خِطَابِي يجهّز عروض الأسعار ومذكّرات التفاهم بصياغة عربية رسمية، وتصدّرها PDF أو Word.',
        en: 'Khetabi writes quotations and agreements in Arabic or English, exported to PDF or Word.',
      },
      cta: { ar: 'جرّبه مجانًا', en: 'Try it free' },
    },
    {
      id: 'fulltime',
      weight: 1,
      fits: [],
      title: { ar: 'ناوي تتفرّغ لقناتك؟', en: 'Going full-time on your channel?' },
      pitch: {
        ar: 'خطاب الاستقالة وشهادة الخبرة بصياغة رسمية سليمة، جاهزان خلال دقائق.',
        en: 'Resignation letter and experience certificate, properly worded, ready in minutes.',
      },
      cta: { ar: 'جهّز خطابك', en: 'Write your letter' },
    },
    {
      id: 'letters',
      weight: 1,
      fits: [],
      title: { ar: '٣١ قالب خطاب رسمي جاهز', en: '31 ready-made official letters' },
      pitch: {
        ar: 'إجازة، استقالة، شهادة راتب، شهادة خبرة… املأ النموذج وحمّل الملف.',
        en: 'Leave, resignation, salary and experience letters. Fill the form, download the file.',
      },
      cta: { ar: 'ابدأ بدون بطاقة ائتمانية', en: 'Start free, no card' },
    },
  ],
  /**
   * Sticky bottom bar. One fixed message, drawn in TrendVid's own chrome, on every page that is
   * allowed to carry a promotion - so it reads as part of the site rather than as a pasted-in ad.
   *
   * It is pinned to one creative rather than rotated: a bar that changes under the reader on every
   * click looks broken, and "fixed, like part of the site" is the whole point. The card inside the
   * page skips this creative so the same pitch is never shown twice on one screen.
   *
   * Dismissible, and the dismissal is remembered - a bar a reader has already closed and that
   * comes back on the next page is the behaviour Google calls an intrusive interstitial.
   */
  bar: {
    enabled: true,
    /** Which creative the bar speaks with. Must be an id in `creatives`. */
    creative: 'cv-ats',
    /** Bar copy is its own: a card has two lines to work with, a bar has one. */
    text: {
      ar: 'سيرة ذاتية ATS مجانية — بالعربي والإنجليزي والألماني',
      en: 'A free ATS CV — in Arabic, English and German',
    },
    cta: { ar: 'أنشئ سيرتك', en: 'Build your CV' },
    /** Days a dismissal is remembered. */
    dismissDays: 14,
  },
};

export const ANALYTICS = {
  enabled: true,
  id: 'G-28Y2VHF39E',
  /** Turn on after a Google-certified CMP is published in AdSense (Privacy & messaging). */
  consentMode: false,
};

/**
 * Affiliate programs for creators.
 * A program is shown only once `url` is a real tracking link: anything containing REPLACE_WITH
 * stays hidden so no untagged (unpaid) clicks are given away.
 * Affiliate links never appear on pages that show YouTube data (YouTube API policy III.G.1.d).
 */
export const AFFILIATES = [
  {
    id: 'vidiq',
    name: 'vidIQ',
    url: 'https://vidiq.com/?ref=REPLACE_WITH_YOUR_ID',
    pitch: {
      ar: 'أفكار فيديو وكلمات مفتاحية وتحليل للمنافسين.',
      en: 'Video ideas, keyword research and competitor insights.',
    },
    fits: ['title-checker', 'description-checker', 'earnings-calculator'],
  },
  {
    id: 'tubebuddy',
    name: 'TubeBuddy',
    url: 'https://www.tubebuddy.com/REPLACE_WITH_YOUR_ID',
    pitch: {
      ar: 'اختبار العناوين والصور المصغّرة وأدوات تحسين الظهور.',
      en: 'A/B tests for titles and thumbnails, plus SEO helpers.',
    },
    fits: ['title-checker', 'thumbnail-checker'],
  },
  {
    id: 'epidemic',
    name: 'Epidemic Sound',
    url: 'https://www.epidemicsound.com/REPLACE_WITH_YOUR_ID',
    pitch: {
      ar: 'موسيقى ومؤثرات صوتية مرخّصة لقناتك دون مطالبات حقوق.',
      en: 'Licensed music and sound effects without copyright claims.',
    },
    fits: ['earnings-calculator', 'description-checker'],
  },
  {
    id: 'veed',
    name: 'VEED',
    url: 'https://veed.io/?via=REPLACE_WITH_YOUR_ID',
    pitch: {
      ar: 'مونتاج وترجمة تلقائية للفيديو من المتصفح.',
      en: 'Browser-based editing and automatic subtitles.',
    },
    fits: ['thumbnail-checker', 'description-checker'],
  },
  {
    id: 'descript',
    name: 'Descript',
    url: 'https://www.descript.com/REPLACE_WITH_YOUR_ID',
    pitch: {
      ar: 'حرّر الفيديو كما تحرّر نصًا مكتوبًا.',
      en: 'Edit video by editing the transcript.',
    },
    fits: ['description-checker', 'title-checker'],
  },
];

/** Countries with a trending page. Order = order in the picker. Arab markets first. */
export const COUNTRIES = [
  { code: 'SA', ar: 'السعودية', en: 'Saudi Arabia' },
  { code: 'AE', ar: 'الإمارات', en: 'United Arab Emirates' },
  { code: 'EG', ar: 'مصر', en: 'Egypt' },
  { code: 'JO', ar: 'الأردن', en: 'Jordan' },
  { code: 'KW', ar: 'الكويت', en: 'Kuwait' },
  { code: 'QA', ar: 'قطر', en: 'Qatar' },
  { code: 'BH', ar: 'البحرين', en: 'Bahrain' },
  { code: 'OM', ar: 'عُمان', en: 'Oman' },
  { code: 'IQ', ar: 'العراق', en: 'Iraq' },
  { code: 'LB', ar: 'لبنان', en: 'Lebanon' },
  { code: 'MA', ar: 'المغرب', en: 'Morocco' },
  { code: 'DZ', ar: 'الجزائر', en: 'Algeria' },
  { code: 'TN', ar: 'تونس', en: 'Tunisia' },
  { code: 'LY', ar: 'ليبيا', en: 'Libya' },
  { code: 'YE', ar: 'اليمن', en: 'Yemen' },
  { code: 'US', ar: 'الولايات المتحدة', en: 'United States' },
  { code: 'GB', ar: 'المملكة المتحدة', en: 'United Kingdom' },
  { code: 'CA', ar: 'كندا', en: 'Canada' },
  { code: 'DE', ar: 'ألمانيا', en: 'Germany' },
  { code: 'FR', ar: 'فرنسا', en: 'France' },
  { code: 'TR', ar: 'تركيا', en: 'Türkiye' },
  { code: 'IN', ar: 'الهند', en: 'India' },
  { code: 'ES', ar: 'إسبانيا', en: 'Spain' },
  { code: 'IT', ar: 'إيطاليا', en: 'Italy' },
  { code: 'NL', ar: 'هولندا', en: 'Netherlands' },
  { code: 'BR', ar: 'البرازيل', en: 'Brazil' },
  { code: 'MX', ar: 'المكسيك', en: 'Mexico' },
  { code: 'ID', ar: 'إندونيسيا', en: 'Indonesia' },
  { code: 'PK', ar: 'باكستان', en: 'Pakistan' },
  { code: 'NG', ar: 'نيجيريا', en: 'Nigeria' },
  { code: 'AU', ar: 'أستراليا', en: 'Australia' },
  { code: 'JP', ar: 'اليابان', en: 'Japan' },
  { code: 'KR', ar: 'كوريا الجنوبية', en: 'South Korea' },
];

/**
 * Country shown when the visitor's own country has no trending page (or is unknown).
 * The cron refreshes every country above, one YouTube call each: keep the list under ~45 so a run
 * stays inside the Workers Free plan's 50 external subrequests per invocation.
 */
export const FALLBACK_COUNTRY = { ar: 'SA', en: 'US' };

/** Visitors located in these countries (Cloudflare IP geolocation) get HTTP 451 instead of the site. */
export const BLOCKED_COUNTRIES = ['IL'];

/** Cookie that remembers the country a visitor picked (overrides IP detection). */
export const COUNTRY_COOKIE = 'tv_country';

/** YouTube video categories offered as filters (ids are YouTube's). */
export const CATEGORIES = [
  { id: '10', slug: 'music', ar: 'موسيقى', en: 'Music' },
  { id: '20', slug: 'gaming', ar: 'ألعاب', en: 'Gaming' },
  { id: '24', slug: 'entertainment', ar: 'ترفيه', en: 'Entertainment' },
  { id: '17', slug: 'sports', ar: 'رياضة', en: 'Sports' },
  { id: '23', slug: 'comedy', ar: 'كوميديا', en: 'Comedy' },
  { id: '25', slug: 'news', ar: 'أخبار وسياسة', en: 'News & Politics' },
  { id: '26', slug: 'howto', ar: 'نصائح وأسلوب حياة', en: 'Howto & Style' },
  { id: '27', slug: 'education', ar: 'تعليم', en: 'Education' },
  { id: '28', slug: 'science', ar: 'علوم وتقنية', en: 'Science & Technology' },
  { id: '1', slug: 'film', ar: 'أفلام ورسوم متحركة', en: 'Film & Animation' },
];

export const TRENDING = {
  /** Videos per chart (YouTube max is 50). */
  pageSize: 50,
  /** Fresh window for on-demand (category) charts. */
  cacheTtlSeconds: 2 * 3600,
  /**
   * KV expiry for every snapshot. YouTube API policy III.E.4 allows at most 30 days;
   * we keep a day so a failed refresh still has something to show.
   */
  maxAgeSeconds: 26 * 3600,
};

export function countryByCode(code) {
  const upper = String(code || '').toUpperCase();
  return COUNTRIES.find((c) => c.code === upper) || null;
}

export function categoryBySlug(slug) {
  return CATEGORIES.find((c) => c.slug === String(slug).toLowerCase()) || null;
}

const PLACEHOLDER_RE = /REPLACE_WITH|YOUR_?ID|example\.com/i;

export function isPlaceholderUrl(url) {
  return !url || PLACEHOLDER_RE.test(String(url));
}

/** Affiliate programs with a real tracking link, optionally only those that fit a tool. */
export function liveAffiliates(toolSlug = null) {
  return AFFILIATES.filter((a) => !isPlaceholderUrl(a.url) && (!toolSlug || a.fits.includes(toolSlug)));
}

/**
 * Shapes Adsterra actually issues. Anything else (a whole pasted <script> tag, a typo, a http://
 * or cross-domain URL) counts as "not configured" rather than being written into the page, so a
 * bad paste can never inject markup or point the site at someone else's script.
 */
const ADSTERRA_KEY_RE = /^[A-Za-z0-9_-]{8,64}$/;
const ADSTERRA_SRC_RE = /^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+\/[A-Za-z0-9/._-]+$/i;

/** The configured Adsterra Direct Banner, or null while its snippet is still a placeholder. */
export function adsterraBanner() {
  const { enabled, banner } = ADSTERRA;
  if (!enabled || !banner) return null;
  if (isPlaceholderUrl(banner.key) || !ADSTERRA_KEY_RE.test(banner.key)) return null;
  if (isPlaceholderUrl(banner.src) || !ADSTERRA_SRC_RE.test(banner.src)) return null;
  return { ...banner };
}

/** The configured Adsterra Native Banner, or null while its snippet is still a placeholder. */
export function adsterraNativeUnit() {
  const { enabled, native } = ADSTERRA;
  if (!enabled || !native) return null;
  if (isPlaceholderUrl(native.src) || !ADSTERRA_SRC_RE.test(native.src)) return null;
  if (isPlaceholderUrl(native.containerId) || !ADSTERRA_KEY_RE.test(native.containerId)) return null;
  return { ...native };
}

/** Stable, non-cryptographic hash - picks one creative for a slot and keeps picking the same one. */
function slotHash(slot) {
  let h = 2166136261;
  for (const ch of String(slot)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0);
}

/**
 * One house-ad creative for this page, or null while the house ad is unconfigured.
 * `slot` names the page ('tools', 'guides', 'about', a tool slug, 'guide:<slug>'); a creative
 * written for that slot wins, otherwise the slot's hash picks one from the weighted pool, so the
 * card is stable per page but varies across the site. Text still holding a REPLACE_WITH marker counts as unconfigured, so
 * a half-written creative never reaches a reader.
 */
export function houseAdUnit(lang, slot = '', { only = '', exclude = [] } = {}) {
  const h = HOUSE_AD;
  if (!h.enabled || isPlaceholderUrl(h.url) || !/^https:\/\//.test(h.url)) return null;
  const all = Array.isArray(h.creatives) ? h.creatives : [];
  const pick = (field) => String(field?.[lang] || field?.en || '');
  const complete = all.filter((c) => {
    const parts = [pick(c.title), pick(c.pitch), pick(c.cta)];
    return parts.every((p) => p && !isPlaceholderUrl(p));
  });
  if (!complete.length) return null;
  if (only) {
    const pinned = complete.find((c) => c.id === only);
    return pinned ? dressed(h, lang, pinned) : null;
  }
  const usable = complete.filter((c) => !exclude.includes(c.id));
  if (!usable.length) return null;
  const targeted = slot ? usable.find((c) => Array.isArray(c.fits) && c.fits.includes(slot)) : null;
  const pool = [];
  for (const c of usable) {
    for (let i = Math.max(1, Math.round(Number(c.weight) || 1)); i > 0; i -= 1) pool.push(c);
  }
  const chosen = targeted || pool[slotHash(slot) % pool.length];
  return dressed(h, lang, chosen);
}

/** A creative plus the shared brand furniture, in one language. */
function dressed(h, lang, creative) {
  const pick = (field) => String(field?.[lang] || field?.en || '');
  return {
    id: creative.id,
    url: h.url,
    badge: pick(h.badge),
    brand: pick(h.brand),
    mono: pick(h.mono).slice(0, 1),
    title: pick(creative.title),
    pitch: pick(creative.pitch),
    cta: pick(creative.cta),
  };
}

/**
 * The sticky bottom bar's unit, or null when it is off or misconfigured.
 * Its creative must exist and be complete, so a typo in `bar.creative` hides the bar rather than
 * rendering a blank strip across every page.
 */
export function houseBarUnit(lang) {
  const bar = HOUSE_AD.bar;
  if (!bar?.enabled) return null;
  const base = houseAdUnit(lang, '', { only: bar.creative });
  if (!base) return null;
  const pick = (field) => String(field?.[lang] || field?.en || '');
  const text = pick(bar.text);
  const cta = pick(bar.cta);
  if (!text || !cta || isPlaceholderUrl(text) || isPlaceholderUrl(cta)) return null;
  const days = Number(bar.dismissDays);
  return { ...base, text, cta, dismissDays: Number.isFinite(days) && days > 0 ? days : 14 };
}

/** The creative the bar has taken, so the in-page card can avoid repeating it. */
export function houseBarCreativeId(lang = 'en') {
  return houseBarUnit(lang)?.id || null;
}

// Cookie consent: the head gate, emitted from baked configuration.
//
// `platform/consent.json` is written by the platform at publish from the
// dealer's consent settings. A dealer with no such file — or with `mode: "off"`
// — gets nothing from this module, and their build is byte-identical to one
// made before consent existed.
//
// With consent on, nothing here names a vendor. A provider is gated by the
// `consentCategory` its own descriptor declared, which is data, so adding a
// provider never edits this file (docs/02 invariant 12a). Everything else a
// page loads from a third party — a pixel pasted into custom code, a chat
// widget, a video or map embed — is gated by the dealer's cookie register: each
// cookie may name the script or frame that sets it, and that URL is held back
// until its category is allowed. That is the only reliable way to block a
// cookie. The register is the dealer's: the platform only seeds a starter list
// (`DEFAULT_COOKIES`) they can move, edit or delete, and no rule lives in code.
//
// The gate is a small inline script, not a deferred one, because it has to run
// before the provider tags it unblocks: those tags have a head-placement
// requirement for complete page-view capture, and activating them from a
// deferred script would move every one of them behind the parse.

import { json } from './analytics-bootstrap.mjs';

export const CONSENT_MODES = ['off', 'opt-out', 'opt-in'];

/** The categories offered when the dealer's settings name none. */
const DEFAULT_CATEGORIES = ['analytics', 'marketing'];

/**
 * The longest a stored choice is kept: a year. The common consent tools default
 * to twelve months, CNIL recommends six, and California lets a business ask
 * again after twelve — so a dealer may choose less, never more.
 */
export const MAX_EXPIRY_DAYS = 365;
const DEFAULT_EXPIRY_DAYS = 365;

/**
 * Categories that can never be marked always active. Measurement and
 * advertising are the two purposes regulators never accept as strictly
 * necessary (EDPB cookie banner taskforce 2023, ICO), so a dealer who marked
 * either would run every tracker in it without asking. Any category an analytics
 * provider is gated under is measurement too, and is refused the same way.
 */
export const NEVER_NECESSARY = ['analytics', 'marketing'];

/** A category name is written into an HTML attribute and a cookie key. */
const isCategory = (name) => typeof name === 'string' && /^[a-z][a-z0-9-]{0,31}$/.test(name);

/**
 * The category a provider is gated under.
 *
 * A provider that declared nothing usable is gated as `analytics` rather than
 * let through: under opt-in, a tag nobody classified is exactly the tag that
 * must not run before the visitor has said yes. The client runtime applies the
 * same rule (`bzConsent.category`), so the head and the adapters agree.
 */
export function consentCategoryOf(provider) {
  const raw = provider?.consentCategory;
  return isCategory(raw) ? raw : 'analytics';
}

const DEFAULT_TEXT = {
  title: 'We value your privacy',
  body:
    'We use cookies to enhance your browsing experience, serve personalized ads or content, ' +
    'and analyze our traffic. By clicking "Accept All", you consent to our use of cookies.',
  acceptAll: 'Accept All',
  rejectAll: 'Reject All',
  preferences: 'Customize',
  save: 'Save My Preferences',
  close: 'Close',
  policyLabel: 'Cookie Policy',
  settingsButton: 'Manage consent',
  preferencesTitle: 'Customize Consent Preferences',
  prefsIntro:
    'We use cookies to help you navigate efficiently and perform certain functions. You will find ' +
    'detailed information about all cookies under each consent category below.',
  gpcNotice:
    "Your browser is sending a Global Privacy Control signal, so non-essential cookies stay off.",
  gpcConfirmation: 'Your Global Privacy Control opt-out signal was detected and honored.',
  dnsLabel: 'Do Not Sell or Share My Personal Information',
  dnsConfirmation: 'You have opted out of the sale/sharing of your personal information.',
  alwaysActive: 'Always Active',
  // Shown in place of a video, map or other embed held back by the register.
  // `{provider}` is the embed's host and `{category}` the category's label.
  embedNotice: 'This content is provided by {provider}, which may set cookies. To view it, allow {category} cookies.',
  embedAllow: 'Allow {category} cookies',
};

const DEFAULT_CATEGORY_TEXT = {
  essential: {
    label: 'Essential',
    description:
      'Essential cookies are required to enable the basic features of this site, such as providing ' +
      'secure log-in or adjusting your consent preferences. These cookies do not store any ' +
      'personally identifiable data.',
  },
  functional: {
    label: 'Functional',
    description:
      'Functional cookies help perform certain functionalities like sharing the content of the ' +
      'website on social media platforms, collecting feedback, and other third-party features.',
  },
  analytics: {
    label: 'Analytics',
    description:
      'Analytical cookies are used to understand how visitors interact with the website. These ' +
      'cookies help provide information on metrics such as the number of visitors, bounce rate, ' +
      'traffic source, etc.',
  },
  marketing: {
    label: 'Marketing',
    description:
      'Marketing cookies are used to provide visitors with customized advertisements based on the ' +
      'pages you visited previously and to analyze the effectiveness of the ad campaigns.',
  },
};

/**
 * The cookie register a dealer starts with: both a declaration a visitor can
 * read and, where a cookie names the script or frame that sets it, a blocking
 * rule. A starter list only — every entry is the dealer's to move to another
 * category, edit or delete, and a dealer who saves their own register no
 * longer reads this one.
 *
 * A name ending in `*` is a prefix (`_ga_*` is every GA4 property cookie): the
 * declaration shows it as written and auto-clearing removes every match.
 *
 * `bz_vid` / `bz_sid` are written in the browser by the platform's analytics
 * runtime on the brand site, so they can be cleared. `bn_*` are the
 * storefront's own identifiers, set by its server HttpOnly on `/store` pages:
 * declared, but only the storefront can clear them.
 */
export const DEFAULT_COOKIES = [
  {
    id: 'ck_bz_consent',
    name: 'bz_consent',
    domain: '',
    duration: '1 year',
    description: "Stores the visitor's cookie consent choices for this site.",
    category: 'essential',
    pattern: '',
    httpOnly: false,
    enabled: true,
  },
  {
    id: 'ck_bz_vid',
    name: 'bz_vid',
    domain: '',
    duration: '1 year',
    description: 'Identifies a returning visitor so this site can count unique visits.',
    category: 'analytics',
    pattern: '',
    httpOnly: false,
    enabled: true,
  },
  {
    id: 'ck_bz_sid',
    name: 'bz_sid',
    domain: '',
    duration: '30 minutes',
    description: 'Groups the pages a visitor views in one visit.',
    category: 'analytics',
    pattern: '',
    httpOnly: false,
    enabled: true,
  },
  {
    id: 'ck_bn_visitor',
    name: 'bn_visitor',
    domain: '',
    duration: '1 year',
    description: 'Identifies a returning visitor on the inventory pages so this site can count unique visits.',
    category: 'analytics',
    pattern: '',
    httpOnly: true,
    enabled: true,
  },
  {
    id: 'ck_bn_session',
    name: 'bn_session',
    domain: '',
    duration: '30 minutes',
    description: 'Groups the inventory pages a visitor views in one visit.',
    category: 'analytics',
    pattern: '',
    httpOnly: true,
    enabled: true,
  },
  {
    id: 'ck_bn_attribution',
    name: 'bn_attribution',
    domain: '',
    duration: '30 days',
    description: 'Remembers which shared link or campaign brought the visitor here.',
    category: 'marketing',
    pattern: '',
    httpOnly: true,
    enabled: true,
  },
  {
    id: 'ck_ga',
    name: '_ga',
    domain: '',
    duration: '2 years',
    description: 'Google Analytics cookie used to distinguish unique users.',
    category: 'analytics',
    pattern: 'google-analytics.com|googletagmanager.com|analytics.google.com|stats.g.doubleclick.net',
    httpOnly: false,
    enabled: true,
  },
  {
    id: 'ck_ga_property',
    name: '_ga_*',
    domain: '',
    duration: '2 years',
    description: 'Google Analytics 4 cookie that keeps the session state of one property.',
    category: 'analytics',
    pattern: '',
    httpOnly: false,
    enabled: true,
  },
  {
    id: 'ck_gid',
    name: '_gid',
    domain: '',
    duration: '1 day',
    description: 'Google Analytics cookie used to distinguish users.',
    category: 'analytics',
    pattern: '',
    httpOnly: false,
    enabled: true,
  },
  {
    id: 'ck_hjsessionuser',
    name: '_hjSessionUser_*',
    domain: '',
    duration: '1 year',
    description: 'Hotjar cookie set when a user first lands on a page.',
    category: 'analytics',
    pattern: 'hotjar.com',
    httpOnly: false,
    enabled: true,
  },
  {
    id: 'ck_hjsession',
    name: '_hjSession_*',
    domain: '',
    duration: '30 minutes',
    description: 'Hotjar cookie that holds the current session data.',
    category: 'analytics',
    pattern: '',
    httpOnly: false,
    enabled: true,
  },
  {
    id: 'ck_fbp',
    name: '_fbp',
    domain: '',
    duration: '3 months',
    description: 'Meta (Facebook) Pixel cookie used to deliver and measure advertising.',
    category: 'marketing',
    pattern: 'connect.facebook.net|facebook.com/tr',
    httpOnly: false,
    enabled: true,
  },
  {
    id: 'ck_fbc',
    name: '_fbc',
    domain: '',
    duration: '3 months',
    description: 'Meta (Facebook) cookie that stores the last ad click.',
    category: 'marketing',
    pattern: '',
    httpOnly: false,
    enabled: true,
  },
  {
    id: 'ck_gcl_au',
    name: '_gcl_au',
    domain: '',
    duration: '3 months',
    description: 'Google Ads / DoubleClick conversion cookie.',
    category: 'marketing',
    // The Ads tag loads from the same host as Analytics; its own path is the
    // longer pattern, so it is held as marketing rather than analytics.
    pattern:
      'googleadservices.com|googlesyndication.com|doubleclick.net|google.com/ads|googletagmanager.com/gtag/js?id=AW-|googletagmanager.com/gtag/js?id=DC-',
    httpOnly: false,
    enabled: true,
  },
  {
    id: 'ck_youtube',
    name: 'YSC',
    domain: '.youtube.com',
    duration: 'Session',
    description:
      'YouTube video player. Embedded videos (including the privacy-enhanced youtube-nocookie.com player) load only once this category is allowed.',
    category: 'functional',
    pattern: 'youtube.com|youtube-nocookie.com|youtu.be|ytimg.com',
    httpOnly: false,
    enabled: true,
  },
  {
    id: 'ck_vimeo',
    name: 'vuid',
    domain: '.vimeo.com',
    duration: '2 years',
    description: 'Vimeo video player. Embedded Vimeo videos load only once this category is allowed.',
    category: 'functional',
    pattern: 'player.vimeo.com|vimeo.com/video',
    httpOnly: false,
    enabled: true,
  },
  {
    id: 'ck_google_maps',
    name: 'NID',
    domain: '.google.com',
    duration: '6 months',
    description: 'Google Maps. Embedded maps load only once this category is allowed.',
    category: 'functional',
    pattern: 'google.com/maps|maps.google.|maps.googleapis.com',
    httpOnly: false,
    enabled: true,
  },
];

const str = (value, fallback) => (typeof value === 'string' && value.trim() ? value : fallback);
const bool = (value, fallback) => (typeof value === 'boolean' ? value : fallback);
const oneOf = (value, options, fallback) => (options.includes(value) ? value : fallback);

/** Only a same-site path or an http(s) URL; anything else is dropped, never linked. */
const safeUrl = (value) =>
  typeof value === 'string' && /^(\/(?!\/)|https?:\/\/)/i.test(value.trim()) ? value.trim() : null;

/** A colour is written into a style attribute, so only a hex literal is kept. */
const hex = (value) =>
  typeof value === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim()) ? value.trim() : null;

/** A font stack is written into a style attribute too: names, quotes, commas, spaces, hyphens. */
const fontFamily = (value) =>
  typeof value === 'string' && value.trim() && value.length <= 120 && /^[A-Za-z0-9 ,'"-]+$/.test(value)
    ? value.trim()
    : null;

/** The storefront prefix the consent log posts under, as the analytics beacon does. */
const prefixOf = (config) =>
  typeof config?.storefrontPrefix === 'string' && /^[a-z0-9-]+$/i.test(config.storefrontPrefix)
    ? config.storefrontPrefix
    : 'store';

/** Pipe, comma or newline separated needles, trimmed and de-duplicated. */
function needlesOf(pattern) {
  if (typeof pattern !== 'string') return [];
  const out = [];
  for (const raw of pattern.split(/[\r\n,|]+/)) {
    const needle = raw.trim();
    if (needle && !out.includes(needle)) out.push(needle);
  }
  return out;
}

function cookieOf(raw, i) {
  if (!raw || typeof raw !== 'object' || !isCategory(raw.category)) return null;
  const text = (value, limit) => (typeof value === 'string' ? value.trim().slice(0, limit) : '');
  return {
    id: text(raw.id, 40) || `ck_${i}`,
    name: text(raw.name, 100),
    domain: text(raw.domain, 255),
    duration: text(raw.duration, 60),
    description: text(raw.description, 500),
    category: raw.category,
    pattern: needlesOf(raw.pattern).join('|'),
    httpOnly: raw.httpOnly === true,
    enabled: raw.enabled !== false,
  };
}

/**
 * The rules a register implies, one per enabled cookie that names the scripts
 * or frames setting it.
 *
 * `providers` are the blocking rules: non-necessary categories, held back until
 * allowed. `exempt` are the same patterns declared under a necessary category —
 * Essential, or one the dealer marked always active — which are never blocked.
 *
 * A URL takes the rule with the **longest** pattern it contains, so a specific
 * entry beats a general one whatever order the register is in
 * (`googletagmanager.com/gtag/js?id=AW-` beats `googletagmanager.com`). On a
 * tie an exempt rule wins: a dealer who declared a URL necessary keeps it
 * unblocked.
 */
function rulesOf(cookies, necessary) {
  const providers = [];
  const exempt = [];
  const seen = new Set();
  for (const cookie of cookies) {
    if (!cookie.enabled) continue;
    const needles = needlesOf(cookie.pattern);
    const key = `${cookie.category}::${needles.join('|')}`;
    if (!needles.length || seen.has(key)) continue;
    seen.add(key);
    (necessary.has(cookie.category) ? exempt : providers).push({ needles, category: cookie.category });
  }
  return { providers, exempt };
}

/**
 * The category a URL is held under, or '' when nothing blocks it. The gate
 * carries an ES5 copy of this rule; the two are tested against each other.
 */
export function classifyUrl(url, rules) {
  const href = String(url || '');
  if (!href) return '';
  let best = '';
  let length = 0;
  for (const rule of rules.providers || []) {
    for (const needle of rule.needles) {
      if (needle.length > length && href.includes(needle)) {
        best = rule.category;
        length = needle.length;
      }
    }
  }
  for (const rule of rules.exempt || []) {
    for (const needle of rule.needles) {
      if (needle.length >= length && href.includes(needle)) return '';
    }
  }
  return best;
}

/**
 * The cookies deleted from the browser while their category is not allowed —
 * the backstop for anything that set a cookie without going through a blocked
 * script. HttpOnly cookies are skipped: the browser cannot touch them. A name
 * ending in `*` clears every cookie starting with the rest.
 */
function clearMapOf(cookies, necessary) {
  return cookies
    .filter((c) => c.enabled && !necessary.has(c.category) && !c.httpOnly && c.name)
    .map((c) => ({ name: c.name, domain: c.domain, category: c.category }));
}

/**
 * Read and normalise the baked consent file.
 *
 * Returns null when consent is off — absent file, or `mode: "off"` — which is
 * the signal every caller uses to emit nothing at all.
 *
 * A file that is present but malformed fails *closed*: an unknown mode is read
 * as opt-in. The file is platform-written, so a bad one is a platform bug, and
 * the safe reading of a bug in a consent setting is the strict one.
 */
export function consentConfig(config) {
  const raw = config?.platformConsent;
  if (!raw || typeof raw !== 'object' || raw.mode === 'off') return null;

  const mode = raw.mode === 'opt-out' ? 'opt-out' : 'opt-in';
  const version = Number.isInteger(raw.version) && raw.version > 0 ? raw.version : 1;
  const expiryDays =
    Number.isInteger(raw.expiryDays) && raw.expiryDays > 0 && raw.expiryDays <= MAX_EXPIRY_DAYS
      ? raw.expiryDays
      : DEFAULT_EXPIRY_DAYS;

  // Every category a provider is gated under must be offered, or a visitor
  // could never grant it and that provider would never load under opt-in.
  const providers = Array.isArray(config?.platformAnalytics?.providers) ? config.platformAnalytics.providers : [];
  const named = Array.isArray(raw.categories) ? raw.categories.filter(isCategory) : DEFAULT_CATEGORIES;
  const categories = [];
  for (const name of [...named, ...providers.map(consentCategoryOf)]) {
    if (name !== 'essential' && !categories.includes(name)) categories.push(name);
  }

  const cookies = (Array.isArray(raw.cookies) ? raw.cookies : DEFAULT_COOKIES)
    .slice(0, 100)
    .map(cookieOf)
    .filter(Boolean);
  // A register entry under a category nobody offers could never be allowed,
  // so that category is offered too — the same rule as for providers.
  for (const cookie of cookies) {
    if (cookie.category !== 'essential' && !categories.includes(cookie.category)) categories.push(cookie.category);
  }

  const text = {};
  for (const [key, fallback] of Object.entries(DEFAULT_TEXT)) text[key] = str(raw.text?.[key], fallback);

  const categoryText = {};
  for (const name of ['essential', ...categories]) {
    const own = raw.categoryText?.[name] ?? {};
    const fallback = DEFAULT_CATEGORY_TEXT[name] ?? {
      label: name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, ' '),
      description: '',
    };
    categoryText[name] = { label: str(own.label, fallback.label), description: str(own.description, fallback.description) };
  }

  const logging = bool(raw.logging, true);
  // Categories the dealer marked always active, like the plugin's "Necessary"
  // flag: locked on for the visitor, never blocked, never cleared. Never one
  // that measures or advertises (`NEVER_NECESSARY`, and every provider's).
  const neverNecessary = new Set([...NEVER_NECESSARY, ...providers.map(consentCategoryOf)]);
  const necessaryCategories = Array.isArray(raw.necessaryCategories)
    ? raw.necessaryCategories.filter((c, i, list) => categories.includes(c) && list.indexOf(c) === i && !neverNecessary.has(c))
    : [];
  const necessary = new Set(['essential', ...necessaryCategories]);

  return {
    mode,
    version,
    expiryDays,
    categories,
    policyUrl: safeUrl(raw.policyUrl),
    revisitButton: raw.revisitButton !== false,
    text,
    categoryText,
    layout: oneOf(raw.layout, ['box', 'banner'], 'box'),
    position: oneOf(raw.position, ['bottom-left', 'bottom-right', 'bottom', 'top', 'center'], 'bottom-left'),
    theme: oneOf(raw.theme, ['light', 'dark'], 'light'),
    colors: {
      primary: hex(raw.primaryColor),
      buttonText: hex(raw.buttonTextColor),
      text: hex(raw.textColor),
      background: hex(raw.backgroundColor),
    },
    fontFamily: fontFamily(raw.fontFamily),
    fontSize: Number.isInteger(raw.fontSize) && raw.fontSize >= 10 && raw.fontSize <= 24 ? raw.fontSize : 14,
    showReject: bool(raw.showReject, true),
    showPreferences: bool(raw.showPreferences, true),
    reloadOnChoice: bool(raw.reloadOnChoice, false),
    revisitPosition: oneOf(raw.revisitPosition, ['bottom-left', 'bottom-right'], 'bottom-left'),
    // A pre-ticked box is not consent (CJEU Planet49; EDPB): under opt-in every
    // optional category starts off, whatever the dealer pre-selected. Under
    // opt-out the switches show what is already running.
    defaultOn:
      mode === 'opt-in' || !Array.isArray(raw.defaultOn)
        ? []
        : raw.defaultOn.filter((c) => categories.includes(c) && !necessary.has(c)),
    necessaryCategories,
    gcm: {
      enabled: bool(raw.gcmEnabled, false),
      adsDataRedaction: bool(raw.gcmAdsDataRedaction, true),
      urlPassthrough: bool(raw.gcmUrlPassthrough, true),
    },
    gpc: { enabled: bool(raw.gpcEnabled, true), showConfirmation: bool(raw.gpcShowConfirmation, true) },
    dns: { enabled: bool(raw.dnsEnabled, true) },
    autoclear: bool(raw.autoclear, true),
    logging,
    logUrl: logging ? `/${prefixOf(config)}/api/consent-log` : null,
    // The storefront's own cookies (bn_*) are HttpOnly, so the banner cannot
    // clear them; after every choice it asks the storefront to, here.
    syncUrl: `/${prefixOf(config)}/api/consent-sync`,
    cookies,
    ...rulesOf(cookies, necessary),
    clearMap: clearMapOf(cookies, necessary),
  };
}

/**
 * The gate, as JavaScript source. ES5, no dependencies, defined once per page.
 *
 * `window.bzConsent` is the whole contract the rest of the page sees:
 *
 * - `allowed(category)` — may this category run now. `essential`, and any
 *   category the dealer marked necessary, always may. A stored choice decides
 *   the rest; with none, Global Privacy Control (honoured unless the dealer
 *   turned it off) denies them, and otherwise the mode does. A choice stored
 *   before the browser sent GPC is set aside while it does (California
 *   §7025: the signal wins over earlier settings); one the visitor makes with
 *   GPC on is marked `g` and stands.
 * - `activate()` — turn every blocked `<script type="text/plain"
 *   data-bz-consent>` and `<iframe data-bz-consent data-bz-src>` whose
 *   category is now allowed into the real thing, in document order, each at
 *   most once. Runs again at DOMContentLoaded for tags later in the page.
 * - `set(choices, action)` — record a choice, update Google Consent Mode,
 *   clear the cookies it does not allow, activate what it does, and announce
 *   it with a `bz:consent` event. Withdrawing a category that was granted (or
 *   whose script already ran) reloads the page, because a script that has run
 *   cannot be un-run.
 *
 * Anything a page injects at runtime — `createElement('script')`, a parsed or
 * `innerHTML` script or iframe — is matched against the register's script
 * patterns and held back the same way until its category is allowed.
 *
 * The cookie carries the settings `version`: raising it asks every visitor
 * again, which is what a changed policy requires.
 */
const GATE = `(function(){
var api=window.bzConsent;var C=api&&api.config;if(!C)return;
var KEY='bz_consent';var gpc=!!(C.gpc&&C.gpc.enabled)&&navigator.globalPrivacyControl===true;
var P=C.providers||[];var E=C.exempt||[];var N=C.necessaryCategories||[];
function category(c){return typeof c==='string'&&/^[a-z][a-z0-9-]{0,31}$/.test(c)?c:'analytics';}
function read(){try{var m=document.cookie.match(/(?:^|; )bz_consent=([^;]*)/);if(!m)return null;var v=JSON.parse(decodeURIComponent(m[1]));return v&&v.v===C.version&&v.c&&typeof v.c==='object'&&!(gpc&&!v.g)?v:null;}catch(e){return null;}}
var choice=read();var ran={};
function necessary(c){return c==='essential'||N.indexOf(c)>-1;}
function allowed(c){c=category(c);if(necessary(c))return true;if(choice)return choice.c[c]===true;if(gpc)return false;return C.mode==='opt-out';}
function match(url){if(!url)return '';url=String(url);var best='',len=0,i,j,n;for(i=0;i<P.length;i++){for(j=0;j<P[i].needles.length;j++){n=P[i].needles[j];if(n.length>len&&url.indexOf(n)>-1){best=P[i].category;len=n.length;}}}for(i=0;i<E.length;i++){for(j=0;j<E[i].needles.length;j++){n=E[i].needles[j];if(n.length>=len&&url.indexOf(n)>-1)return '';}}return best;}
function blocking(url){var c=match(url);if(!c)return '';if(allowed(c)){ran[c]=true;return '';}return c;}
function tagOf(el){return el.getAttribute('data-bz-consent')||el.getAttribute('data-bznrd-category');}
function srcOf(el){return el.getAttribute('data-bz-src')||el.getAttribute('data-bznrd-src');}
function hold(el,c,src){el.setAttribute('data-bz-consent',c);el.setAttribute('data-bz-src',src);}
var SD=window.HTMLScriptElement?Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype,'src'):null;
function activate(){var list=document.querySelectorAll('script[type="text/plain"][data-bz-consent],script[data-bz-held][data-bz-src],iframe[data-bz-consent][data-bz-src],img[data-bz-consent][data-bz-src],script[type="text/plain"][data-bznrd-category],iframe[data-bznrd-category][data-bznrd-src]');for(var i=0;i<list.length;i++){var el=list[i];if(el.getAttribute('data-bz-ran'))continue;var c=tagOf(el);if(!allowed(c))continue;el.setAttribute('data-bz-ran','1');ran[category(c)]=true;var src=srcOf(el);var tn=String(el.tagName).toLowerCase();if(tn==='iframe'||tn==='img'){if(src)el.setAttribute('src',src);continue;}if(el.getAttribute('data-bz-held')){if(src){if(SD&&SD.set)SD.set.call(el,src);else el.setAttribute('src',src);}continue;}var s=document.createElement('script');for(var a=0;a<el.attributes.length;a++){var n=el.attributes[a].name;if(n!=='type'&&n.indexOf('data-bz-')!==0&&n.indexOf('data-bznrd-')!==0)s.setAttribute(n,el.attributes[a].value);}if(src){s.src=src;s.async=true;}else{s.text=el.text;}el.parentNode.insertBefore(s,el.nextSibling);}}
function gcmState(){var g=function(c){return allowed(c)?'granted':'denied';};return{ad_storage:g('marketing'),ad_user_data:g('marketing'),ad_personalization:g('marketing'),analytics_storage:g('analytics'),functionality_storage:g('functional'),personalization_storage:g('functional'),security_storage:'granted'};}
function gtag(){window.dataLayer=window.dataLayer||[];if(typeof window.gtag==='function')window.gtag.apply(window,arguments);else window.dataLayer.push(arguments);}
function erase(name,domain){var exp='=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=';var host=location.hostname||'';var ds=['',host];var parts=host.split('.');while(parts.length>1){ds.push('.'+parts.join('.'));parts.shift();}if(domain&&ds.indexOf(domain)<0)ds.push(domain);var ps=['/',location.pathname||'/'];for(var d=0;d<ds.length;d++){for(var p=0;p<ps.length;p++){document.cookie=name+exp+ps[p]+(ds[d]?'; domain='+ds[d]:'');}}}
function names(prefix){var out=[];var all=document.cookie?document.cookie.split('; '):[];for(var i=0;i<all.length;i++){var k=all[i].split('=')[0];if(k.indexOf(prefix)===0)out.push(k);}return out;}
function clear(){if(!C.autoclear)return;var map=C.clearMap||[];for(var i=0;i<map.length;i++){if(allowed(map[i].category))continue;var nm=map[i].name;if(nm.charAt(nm.length-1)==='*'){var ks=names(nm.slice(0,-1));for(var k=0;k<ks.length;k++)erase(ks[k],map[i].domain);}else erase(nm,map[i].domain);}}
function uid(){return 'bzc-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);}var pending=null;function id(){return (choice&&choice.id)||pending||(pending=uid());}
function normalise(next){var c={};for(var i=0;i<C.categories.length;i++){var k=C.categories[i];c[k]=necessary(k)||!!(next&&next[k]===true);}return c;}
function wouldWithdraw(next){var c=normalise(next);var prev=choice?choice.c:{};for(var k in c){if(c[k]!==true&&(prev[k]===true||ran[k]))return true;}return false;}
function set(next,action){var c=normalise(next);var withdrawn=wouldWithdraw(next);choice={v:C.version,c:c,t:Date.now(),id:id(),a:typeof action==='string'?action:'custom'};if(gpc)choice.g=1;var exp=new Date(Date.now()+C.expiryDays*864e5).toUTCString();document.cookie=KEY+'='+encodeURIComponent(JSON.stringify(choice))+'; path=/; expires='+exp+'; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');if(C.gcm&&C.gcm.enabled)gtag('consent','update',gcmState());clear();try{document.dispatchEvent(new CustomEvent('bz:consent',{detail:{choices:c,withdrawn:withdrawn,action:choice.a,id:choice.id}}));}catch(e){}if(withdrawn){location.reload();return;}activate();}
if(P.length){var nativeCreate=document.createElement;
document.createElement=function(tag){var el=nativeCreate.apply(document,arguments);if((''+tag).toLowerCase()!=='script')return el;var nativeSet=el.setAttribute;function held(v){var c='';try{c=blocking(v);}catch(x){}if(!c)return false;nativeSet.call(el,'data-bz-consent',c);nativeSet.call(el,'data-bz-src',String(v));nativeSet.call(el,'data-bz-held','1');return true;}
try{Object.defineProperty(el,'src',{configurable:true,enumerable:true,get:function(){return SD&&SD.get?SD.get.call(el):el.getAttribute('src');},set:function(v){if(held(v))return;if(SD&&SD.set)SD.set.call(el,v);else nativeSet.call(el,'src',v);}});}catch(e){}
el.setAttribute=function(n,v){if((''+n).toLowerCase()==='src'&&held(v))return;return nativeSet.call(el,n,v);};return el;};
try{var ip=window.HTMLIFrameElement&&HTMLIFrameElement.prototype;var isrc=ip?Object.getOwnPropertyDescriptor(ip,'src'):null;if(isrc&&isrc.set){Object.defineProperty(ip,'src',{configurable:true,enumerable:isrc.enumerable,get:isrc.get,set:function(v){var c='';try{c=blocking(v);}catch(e){}if(c){hold(this,c,String(v));isrc.set.call(this,'about:blank');return;}isrc.set.call(this,v);}});}var mp=window.HTMLImageElement&&HTMLImageElement.prototype;var msrc=mp?Object.getOwnPropertyDescriptor(mp,'src'):null;if(msrc&&msrc.set){Object.defineProperty(mp,'src',{configurable:true,enumerable:msrc.enumerable,get:msrc.get,set:function(v){var c='';try{c=blocking(v);}catch(e){}if(c){hold(this,c,String(v));return;}msrc.set.call(this,v);}});}var nativeAttr=Element.prototype.setAttribute;Element.prototype.setAttribute=function(n,v){if((this.tagName==='IFRAME'||this.tagName==='IMG')&&(''+n).toLowerCase()==='src'){var c='';try{c=blocking(v);}catch(e){}if(c){hold(this,c,String(v));return this.tagName==='IFRAME'?nativeAttr.call(this,'src','about:blank'):undefined;}}return nativeAttr.apply(this,arguments);};}catch(e){}
try{function sanitize(h,el){if(typeof h!=='string'||!/<(iframe|img)\b/i.test(h))return h;var t=el&&el.localName;if(t==='script'||t==='style'||t==='textarea'||t==='title'||t==='noscript')return h;try{var dd=document.implementation.createHTMLDocument('');var host=dd.createElement(t&&/^[a-z][a-z0-9-]*$/.test(t)?t:'div');ih.set.call(host,h);var fs=host.querySelectorAll('iframe[src],img[src]');var ch=false;for(var i=0;i<fs.length;i++){var u=fs[i].getAttribute('src')||'';var c=u.indexOf('about:blank')===0?'':blocking(u);if(c){hold(fs[i],c,u);if(fs[i].localName==='img')fs[i].removeAttribute('src');else fs[i].setAttribute('src','about:blank');ch=true;}}return ch?host.innerHTML:h;}catch(e){return h;}}
var ih=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');if(ih&&ih.set)Object.defineProperty(Element.prototype,'innerHTML',{configurable:true,enumerable:ih.enumerable,get:ih.get,set:function(v){ih.set.call(this,sanitize(v,this));}});
var iah=Element.prototype.insertAdjacentHTML;Element.prototype.insertAdjacentHTML=function(p,h){var edge=(''+p).toLowerCase();return iah.call(this,p,sanitize(h,edge==='beforebegin'||edge==='afterend'?this.parentElement:this));};}catch(e){}
try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var added=ms[i].addedNodes;for(var j=0;j<added.length;j++){var n=added[j];if(!n||n.nodeType!==1||n.hasAttribute('data-bz-consent')||n.hasAttribute('data-bznrd-category'))continue;var t=n.tagName.toLowerCase();var src=n.getAttribute('src')||'';if(t==='script'){if((n.getAttribute('type')||'').toLowerCase()==='text/plain')continue;var c=blocking(src);if(c&&n.parentNode){var r=nativeCreate.call(document,'script');for(var a=0;a<n.attributes.length;a++){var an=n.attributes[a].name;if(an!=='src'&&an!=='type')r.setAttribute(an,n.attributes[a].value);}r.type='text/plain';hold(r,c,src);n.parentNode.replaceChild(r,n);}}else if(t==='iframe'&&src.indexOf('about:blank')!==0){var ic=blocking(src);if(ic){hold(n,ic,src);n.setAttribute('src','about:blank');}}else if(t==='img'&&src){var mc=blocking(src);if(mc){hold(n,mc,src);n.removeAttribute('src');}}}}}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
}
if(C.gcm&&C.gcm.enabled){if(C.gcm.urlPassthrough)gtag('set','url_passthrough',true);if(C.gcm.adsDataRedaction)gtag('set','ads_data_redaction',true);var d=gcmState();d.wait_for_update=500;gtag('consent','default',d);}
try{clear();}catch(e){}
api.category=category;api.allowed=allowed;api.activate=activate;api.set=set;api.gpc=gpc;api.match=match;api.clear=clear;api.wouldWithdraw=wouldWithdraw;api.id=id;api.necessary=necessary;
api.choice=function(){return choice?choice.c:null;};api.record=function(){return choice;};api.needsChoice=function(){return !choice&&!gpc;};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',activate);
})();`;

/**
 * Everything consent puts in `<head>`: its configuration and the gate.
 *
 * Emitted before anything else that can run script — dealer custom code, the
 * platform loader, provider tags — so that `bzConsent` and its blocker exist by
 * the time any of them is parsed.
 */
export function consentHead(config) {
  const gate = consentGateScript(config);
  return gate ? `\n<script>${gate}</script>` : '';
}

/**
 * The same gate as bare JavaScript — this dealer's configuration and the gate
 * code, no `<script>` tags — or '' with consent off. The build publishes it as
 * `partials/consent-gate.js` so the storefront's `/store/*` pages run exactly
 * the gate the brand site does, first in their `<head>`.
 */
export function consentGateScript(config) {
  const consent = consentConfig(config);
  if (!consent) return '';
  return `window.bzConsent={config:${json(consent)}};${GATE}`;
}

/** An inline script held back until `category` is allowed. */
export function gatedInline(category, code) {
  return `<script type="text/plain" data-bz-consent="${category}">${code}</script>`;
}

/**
 * An external script held back until `category` is allowed; loaded async when
 * it is. `attrs` is a pre-escaped attribute string the gate copies onto the
 * real script — every attribute except `type` and the gate's own `data-bz-*`.
 */
export function gatedSrc(category, src, escape, attrs = '') {
  return `<script type="text/plain" data-bz-consent="${category}" data-bz-src="${escape(src)}"${attrs}></script>`;
}

/** Runs the gate over every blocked tag parsed so far. Emitted after the last one. */
export const ACTIVATE = '\n<script>window.bzConsent&&bzConsent.activate&&bzConsent.activate();</script>';

const SRC_ATTR = /(\s)src\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/i;

/**
 * Hold back every `<script src>`, `<iframe src>` and `<img src>` in a piece of
 * markup whose URL matches a pattern in the register — the build-time half of
 * the blocker, for dealer custom code, embeds and tracking pixels that are in
 * the page as written. A held image has no `src` at all until it is allowed.
 *
 * The output is the same for every visitor, so it is safe to cache; the gate
 * restores each tag in the visitor's browser once its category is allowed.
 * With consent off, or a register that blocks nothing, the markup is returned
 * untouched.
 */
export function gateMarkup(html, config) {
  if (!html || typeof html !== 'string') return html;
  const consent = consentConfig(config);
  if (!consent || !consent.providers.length) return html;
  const categoryFor = (url) => classifyUrl(url, consent);
  return html.replace(/<(script|iframe|img)\b([^>]*)>/gi, (tag, name, attrs) => {
    if (/\sdata-(?:bz-consent|bznrd-category)\s*=/i.test(attrs)) return tag;
    const m = attrs.match(SRC_ATTR);
    if (!m) return tag;
    const category = categoryFor(m[3] ?? m[4] ?? m[5] ?? '');
    if (!category) return tag;
    const value = m[5] !== undefined ? `"${m[5]}"` : m[2];
    // Function replacers, so a `$` in a dealer's URL is never read as a pattern.
    if (name.toLowerCase() === 'img') {
      const rest = attrs.replace(SRC_ATTR, (_, space) => `${space}data-bz-consent="${category}" data-bz-src=${value}`);
      return `<${name}${rest}>`;
    }
    if (name.toLowerCase() === 'iframe') {
      const rest = attrs.replace(SRC_ATTR, (_, space) => `${space}src="about:blank" data-bz-consent="${category}" data-bz-src=${value}`);
      return `<${name}${rest}>`;
    }
    const rest = attrs
      .replace(/\stype\s*=\s*("[^"]*"|'[^']*'|[^\s"'>]+)/i, () => '')
      .replace(SRC_ATTR, (_, space) => `${space}data-bz-src=${value}`);
    return `<${name} type="text/plain" data-bz-consent="${category}"${rest}>`;
  });
}

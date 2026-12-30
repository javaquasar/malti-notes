const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const root = process.env.SITE_BUILD_ROOT ? path.resolve(process.env.SITE_BUILD_ROOT) : path.resolve(__dirname, "..");
const outputFile = path.join(root, "service-worker.js");
const checkOnly = process.argv.includes("--check");

function walk(directory, extension) {
  return fs.readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const relative = path.posix.join(directory.replaceAll("\\", "/"), entry.name);
    return entry.isDirectory() ? walk(relative, extension) : (relative.endsWith(extension) ? [relative] : []);
  });
}

function versionedReferences() {
  if (process.env.SITE_BUILD_ROOT) return []; // Published releases version the containing asset namespace.
  const sources = [...fs.readdirSync(root).filter((file) => file.endsWith(".html")), ...walk("assets/css", ".css")];
  return sources.flatMap((file) => {
    const text = fs.readFileSync(path.join(root, file), "utf8");
    return [...text.matchAll(/["']([^"']+\.(?:css|js)\?v=[a-zA-Z0-9._-]+)["']/g)].flatMap((match) => {
      const url = new URL(match[1], `https://local.invalid/${file}`);
      return url.origin === "https://local.invalid" ? [`.${url.pathname}${url.search}`] : [];
    });
  });
}

const coreAssets = [
  "./",
  ...fs.readdirSync(root).filter((file) => file.endsWith(".html")).sort().map((file) => `./${file}`),
  "./manifest.webmanifest",
  ...walk("assets/css", ".css").sort().map((file) => `./${file}`),
  ...walk("assets/js", ".js").sort().map((file) => `./${file}`),
  ...versionedReferences(),
  "./assets/data/site-map.json",
  "./assets/data/firebase-config.json",
  "./assets/data/search-index.json",
  "./assets/data/course_path.json",
  "./assets/data/course_exercises.json",
  "./assets/data/course/manifest.json",
  "./assets/data/teaching_depth_report.json",
  "./assets/data/course_verb_paradigms.json",
  "./assets/data/grammar_targets.json",
  "./assets/data/about_me_examples.json",
  "./assets/data/about_me_options.json",
  "./assets/data/numbers_expansion.json",
  "./assets/data/numbers_time_drills.json",
  "./assets/data/word_pronunciation.json",
  "./assets/data/particles_prepositions_examples.json",
  "./assets/data/reading_red_cave_examples.json",
  "./assets/data/directions_particles_examples.json",
  "./assets/data/gender_agreement_examples.json",
  "./assets/data/noun_plurals_examples.json",
  "./assets/data/imperative_verbs_examples.json",
  "./assets/data/directions_town_examples.json",
  "./assets/data/places_events_examples.json",
  "./assets/data/lesson05_exercises.json",
  "./assets/data/gender_agreement_exercises.json",
  "./assets/data/food_examples.json",
  "./assets/data/pasta_recipe_examples.json",
  "./assets/data/pasta_recipe_exercises.json",
  "./assets/data/homonyms_synonyms_examples.json",
  "./assets/data/opposites_examples.json",
  "./assets/data/comparisons_examples.json",
  "./assets/data/il_ligi_examples.json",
  "./assets/data/il_ligi_exercises.json",
  "./assets/data/in_negattiv_examples.json",
  "./assets/data/in_negattiv_exercises.json",
  "./assets/data/describe_compare_exercises.json",
  "./assets/data/language_context_exercises.json",
  "./assets/data/synonym_game_exercises.json",
  "./assets/data/transport_examples.json",
  "./assets/data/restaurant_ordering_examples.json",
  "./assets/data/food_cafe_exercises.json",
  "./assets/data/everyday_scenarios_exercises.json",
  "./assets/data/three_words_examples.json",
  "./assets/data/tonina_listening_examples.json",
  "./assets/data/daily_problems_examples.json",
  "./assets/data/daily_routine_examples.json",
  "./assets/data/school_classroom_examples.json",
  "./assets/data/emotions_examples.json",
  "./assets/data/b3_revision_examples.json",
  "./assets/data/b3_revision_exercises.json",
  "./assets/data/b3_practice_bank.json",
  "./assets/data/b3_context_examples.json",
  "./assets/data/b3_context_exercises.json",
  "./assets/data/b3_speaking_tasks.json",
  "./assets/audio/b3-calendar-weekday.wav",
  "./assets/audio/context-dar-place.mp3",
  "./assets/audio/context-dar-turn.mp3",
  "./assets/audio/context-daq-soup.mp3",
  "./assets/audio/context-daqq-guitar.mp3",
  "./assets/img/b3-town-map.svg",
  "./assets/data/lesson01_exercises.json",
  "./assets/data/lesson01_practice.json",
  ...fs.readdirSync(path.join(root, "assets/data")).filter((file) => file.endsWith("_lesson01_examples.json")).sort().map((file) => "./assets/data/" + file),
  "./assets/img/favicon-option-speech.svg",
];

const lazyAssets = [
  './assets/data/vocabulary_review_catalog.json',
  "./assets/img/picture-people-in-kitchen.png",
  "./assets/img/picture-playing-with-water.png",
  "./assets/img/picture-countryside-path.png",
  "./assets/img/picture-street-under-clouds.jpeg",
  ...walk("assets/audio/vocabulary", ".mp3").sort().map((file) => "./" + file),
  ...walk('assets/img/mdi', '.svg').sort().map((file) => './' + file),
  ...[...require('./vocabulary_image_inventory').vocabularyFiles().keys()].map((file) => './assets/data/' + file),
  './assets/data/year4_revision_vocabulary.json',
  ...walk('assets/img/openmoji', '.svg').sort().map((file) => './' + file),
  ...walk('assets/img/game-icons', '.svg').sort().map((file) => './' + file),
  ...walk('assets/img/cc0', '.svg').sort().map((file) => './' + file),
  "./assets/data/course_milestone_assessments.json",
  "./assets/data/comprehensive_test_bank.json",
];

const uniqueCoreAssets = [...new Set(coreAssets)];
const uniqueLazyAssets = [...new Set(lazyAssets)];
const overlappingAssets = uniqueLazyAssets.filter((asset) => uniqueCoreAssets.includes(asset));
if (overlappingAssets.length) {
  throw new Error(`Assets cannot be both core and lazy: ${overlappingAssets.join(", ")}`);
}

const versionedAssets = [...uniqueCoreAssets, ...uniqueLazyAssets];
const revision = crypto.createHash("sha256");
versionedAssets.filter((asset) => asset !== "./").forEach((asset) => {
  const file = path.join(root, asset.slice(2).split("?")[0]);
  if (!fs.existsSync(file)) throw new Error(`Service worker asset is missing: ${asset}`);
  revision.update(asset);
  revision.update(fs.readFileSync(file));
});
const version = revision.digest("hex").slice(0, 12);
const assetBytes = (asset) => asset === "./" ? 0 : fs.statSync(path.join(root, asset.slice(2).split("?")[0])).size;
const coreBytes = uniqueCoreAssets.reduce((total, asset) => total + assetBytes(asset), 0);
const lazyBytes = uniqueLazyAssets.reduce((total, asset) => total + assetBytes(asset), 0);
const serializedCoreAssets = JSON.stringify(uniqueCoreAssets, null, 2).replace(/^/gm, "  ");
const serializedLazyAssets = JSON.stringify(uniqueLazyAssets, null, 2).replace(/^/gm, "  ");
const output = `const CACHE_PREFIX = "malti-notes-";
const CACHE_NAME = \`\${CACHE_PREFIX}${version}\`;
const CORE_ASSETS = ${serializedCoreAssets.trimStart()};
const LAZY_ASSETS = ${serializedLazyAssets.trimStart()};
const LAZY_ASSET_URLS = new Set(LAZY_ASSETS.map((asset) => new URL(asset, self.registration.scope).href));

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
      // Replace old workers immediately after a complete install: the recording
      // was withdrawn, so connected clients must stop serving cached copies.
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key))))
      // Also remove a restored or previously fetched copy in the current cache.
      .then(() => caches.open(CACHE_NAME))
      .then(async (cache) => {
        const requests = await cache.keys();
        await Promise.all(requests.filter((request) => isRetiredMedia(new URL(request.url))).map((request) => cache.delete(request)));
      })
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

async function cacheResponse(request, response) {
  if (response && response.ok) {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  }
  return response;
}

async function navigationResponse(request) {
  try {
    return await cacheResponse(request, await fetch(request));
  } catch (error) {
    const exact = await caches.match(request);
    if (exact) return exact;
    const address = new URL(request.url);
    if (address.pathname.endsWith(".html")) {
      address.search = "";
      address.hash = "";
      const page = await caches.match(address.href);
      if (page) return page;
    }
    return caches.match(new URL("index.html", self.registration.scope).href);
  }
}

async function assetResponse(request) {
  const cached = await caches.match(request);
  const network = fetch(request).then((response) => cacheResponse(request, response)).catch(() => cached);
  return cached || network;
}

async function lazyAssetResponse(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  return cacheResponse(request, await fetch(request));
}

async function mediaResponse(request) {
  const cache = await caches.open(CACHE_NAME);
  let response = await cache.match(request.url);
  if (!response) {
    response = await fetch(request.url);
    if (response.ok && response.status === 200) await cache.put(request.url, response.clone());
  }
  const range = request.headers.get("range");
  if (!range || response.status !== 200) return response;
  const bytes = await response.arrayBuffer();
  const match = /^bytes=(\\d*)-(\\d*)$/.exec(range);
  const length = bytes.byteLength;
  let start = match?.[1] ? Number(match[1]) : 0;
  let end = match?.[2] ? Number(match[2]) : length - 1;
  if (match && !match[1] && match[2]) { start = Math.max(0, length - end); end = length - 1; }
  if (!match || (!match[1] && !match[2]) || start >= length || end < start) {
    return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + length } });
  }
  end = Math.min(end, length - 1);
  return new Response(bytes.slice(start, end + 1), { status: 206, headers: {
    "Content-Type": response.headers.get("Content-Type") || (request.url.endsWith(".mp3") ? "audio/mpeg" : "audio/mp4"), "Accept-Ranges": "bytes",
    "Content-Range": "bytes " + start + "-" + end + "/" + length, "Content-Length": String(end - start + 1)
  } });
}

function isRetiredMedia(url) {
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); }
  catch (error) { return false; }
  return /\\/assets\\/(?:[a-f0-9]{16}\\/)?audio\\/tonina\\.m4a$/.test(pathname);
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  // Block retired raw and revisioned URLs before any cache or network fallback.
  if (isRetiredMedia(url)) {
    event.respondWith(Promise.resolve(new Response("This recording is no longer available.", {
      status: 410, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    })));
  } else if (request.mode === "navigate") {
    event.respondWith(navigationResponse(request));
  } else if ((url.pathname.endsWith(".m4a") || url.pathname.endsWith(".mp3")) && LAZY_ASSET_URLS.has(url.href)) {
    event.respondWith(mediaResponse(request));
  } else if (LAZY_ASSET_URLS.has(url.href)) {
    event.respondWith(lazyAssetResponse(request));
  } else {
    event.respondWith(assetResponse(request));
  }
});
`;

if (checkOnly) {
  const normalizeRevision = (value) => value.replace(/const CACHE_NAME = `\$\{CACHE_PREFIX\}[a-f0-9]{12}`;/, "const CACHE_NAME = `${CACHE_PREFIX}<revision>`;");
  const current = fs.existsSync(outputFile) ? fs.readFileSync(outputFile, "utf8") : "";
  if (normalizeRevision(current) !== normalizeRevision(output)) {
    console.error("fail service-worker.js is stale; run npm run pwa:build");
    process.exit(1);
  }
  console.log(`ok service worker revision ${version} precaches ${uniqueCoreAssets.length} core assets (${coreBytes} bytes) and defers ${uniqueLazyAssets.length} assets (${lazyBytes} bytes)`);
} else {
  fs.writeFileSync(outputFile, output, "utf8");
  console.log(`wrote service-worker.js revision ${version} with ${uniqueCoreAssets.length} core assets (${coreBytes} bytes) and ${uniqueLazyAssets.length} lazy assets (${lazyBytes} bytes)`);
}

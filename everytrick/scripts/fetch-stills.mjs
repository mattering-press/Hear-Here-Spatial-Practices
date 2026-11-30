// SPDX-License-Identifier: AGPL-3.0-or-later. Part of everytrickinthebook, https://everytrick.org/. Copyright © 2026 Studio Julien McHardy (SJMcH) and the everytrickinthebook contributors. See NOTICE.md.
// A still for every film the book shows from another site, fetched once, on your own computer, and kept in the
// repository, so that the Collage, the Items and media.json show each film with a picture without readers' browsers
// ever asking Vimeo, YouTube or archive.org for one. Not part of the build ("Plan: Collage beta" in DEVELOPMENT.md).
//
//   cd everytrick && npm run fetch-stills                 every film of the last build that has no still yet
//   npm run fetch-stills -- <name> [<name> …]             these films, fetched again
//   npm run fetch-stills -- --dry-run                     says what it would fetch, and writes nothing
//
// It reads the films from the last build's media.json (_site/media.json: run npm run build first), which has the new
// items too, not yet in media/register.csv. For each `watch` item:
//   Vimeo (vimeo.com/<id>)          the picture and the length its oEmbed gives (https://vimeo.com/api/oembed.json)
//   YouTube (watch?v=<id>)          the largest picture YouTube gives (maxresdefault, else hqdefault); no length
//   archive.org (details/<id>)      a frame of the film itself, taken with ffmpeg a tenth of the way in (archive.org's
//                                   own thumbnails are 160 px wide), and the length its metadata gives
// and writes
//   media/stills/<name>.jpg         at most 1600 px wide, JPEG quality 85
//   media/stills/stills.json        for each, by the film's name: its address (`source`, by which the build finds the
//                                   still, since a new item's name is only drafted until it is numbered), the still's
//                                   file, where it came from, the day it was fetched, and the film's length in seconds
//                                   where the site gives it
// A film on another site (the BBC's player) gets none, and the script says so. The build makes the 800 px copy that
// the pages show. Running the script again for a film replaces its still: to choose another frame of an archive.org
// film, run it with --at=<seconds> and the film's name.
//
// Needs ffmpeg for archive.org films (brew install ffmpeg; Debian and Ubuntu: sudo apt-get install ffmpeg).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { REPO_ROOT } from '../convert.mjs';

const DIR = join(REPO_ROOT, 'media', 'stills');
const LOG = join(DIR, 'stills.json');
const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const at = Number((args.find((a) => a.startsWith('--at=')) || '').slice(5)) || null;
const names = args.filter((a) => !a.startsWith('--'));
const HEADERS = { 'user-agent': 'everytrickinthebook fetch-stills (https://everytrick.org/)' };

async function get(url, as = 'json') {
  const response = await fetch(url, { headers: HEADERS });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return as === 'json' ? response.json() : Buffer.from(await response.arrayBuffer());
}

// where a film is, from its address: { site, id } or null
function where(source) {
  let m;
  if ((m = /vimeo\.com\/(?:video\/)?(\d+)/.exec(source))) return { site: 'vimeo', id: m[1] };
  if ((m = /youtube\.com\/watch\?v=([\w-]+)/.exec(source) || /youtu\.be\/([\w-]+)/.exec(source))) return { site: 'youtube', id: m[1] };
  if ((m = /archive\.org\/details\/([^/?#]+)/.exec(source))) return { site: 'archive', id: m[1] };
  return null;
}

// -> { image: Buffer, from: address, duration: seconds or null }
async function fetchStill({ site, id }, source) {
  if (site === 'vimeo') {
    const o = await get(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(source)}&width=1600`);
    const url = o.thumbnail_url.replace(/_\d+x\d+(?=\.|$)/, '_1600');
    return { image: await get(url, 'buffer'), from: url, duration: o.duration || null };
  }
  if (site === 'youtube') {
    for (const size of ['maxresdefault', 'hqdefault']) {
      const url = `https://img.youtube.com/vi/${id}/${size}.jpg`;
      try { return { image: await get(url, 'buffer'), from: url, duration: null }; } catch { /* the next size */ }
    }
    throw new Error(`YouTube has no picture for ${id}`);
  }
  // archive.org: the item's first MP4 (an original or a derivative), and a frame of it
  const meta = await get(`https://archive.org/metadata/${encodeURIComponent(id)}`);
  const films = (meta.files || []).filter((f) => /\.mp4$/i.test(f.name));
  const film = films.find((f) => f.source === 'original') || films[0];
  if (!film) throw new Error(`archive.org item ${id} has no MP4`);
  const duration = Number(film.length) || null;
  const seconds = at ?? Math.min(60, Math.max(2, Math.round((duration || 20) / 10)));
  const url = `https://archive.org/download/${encodeURIComponent(id)}/${film.name.split('/').map(encodeURIComponent).join('/')}`;
  const ff = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-ss', String(seconds), '-i', url, '-frames:v', '1', '-f', 'image2', '-c:v', 'png', 'pipe:1'],
    { maxBuffer: 1 << 28 });
  if (ff.error) throw new Error(`ffmpeg is needed for archive.org films: ${ff.error.message}`);
  if (ff.status !== 0 || !ff.stdout.length) throw new Error(`ffmpeg could not take a frame of ${url}: ${ff.stderr}`);
  return { image: ff.stdout, from: `${url}#t=${seconds}`, duration };
}

const built = join(REPO_ROOT, '_site', 'media.json');
if (!existsSync(built)) { console.error('No _site/media.json: run npm run build first.'); process.exit(1); }
const log = existsSync(LOG) ? JSON.parse(readFileSync(LOG, 'utf8')) : {};
const has = (source) => Object.values(log).some((e) => e.source === source && existsSync(join(REPO_ROOT, e.file)));
const films = JSON.parse(readFileSync(built, 'utf8')).items.filter((it) => it.kind === 'watch' && (!names.length || names.includes(it.name)));
const unknown = names.filter((n) => !films.some((f) => f.name === n));
if (unknown.length) { console.error(`not a film of the last build: ${unknown.join(', ')}`); process.exit(1); }
let made = 0;
for (const film of films) {
  const file = join(DIR, `${film.name}.jpg`);
  const w = where(film.source);
  if (!w) { if (/^https?:/.test(film.source)) console.log(`${film.name}: no still (a film on ${new URL(film.source).hostname})`); continue; }
  if (!names.length && has(film.source)) continue;
  if (dry) { console.log(`${film.name}: would fetch a still from ${w.site} (${w.id})`); continue; }
  try {
    const still = await fetchStill(w, film.source);
    mkdirSync(DIR, { recursive: true });
    const info = await sharp(still.image).resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 85, mozjpeg: true }).toFile(file);
    for (const [k, e] of Object.entries(log)) if (e.source === film.source && k !== film.name) delete log[k];
    log[film.name] = { source: film.source, file: `media/stills/${film.name}.jpg`, from: still.from, fetched: new Date().toISOString().slice(0, 10), duration: still.duration, width: info.width, height: info.height };
    made++;
    console.log(`${film.name}: ${info.width} × ${info.height}${still.duration ? `, ${Math.round(still.duration)} s` : ''}, from ${w.site}`);
  } catch (e) {
    console.error(`${film.name}: ${e.message}`);
  }
}
if (!dry && made) writeFileSync(LOG, JSON.stringify(Object.fromEntries(Object.entries(log).sort(([a], [b]) => a.localeCompare(b))), null, 2) + '\n');
console.log(dry ? 'Nothing written (--dry-run).' : `${made} still${made === 1 ? '' : 's'} written to media/stills/.`);

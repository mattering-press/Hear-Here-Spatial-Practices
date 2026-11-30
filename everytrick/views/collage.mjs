// SPDX-License-Identifier: AGPL-3.0-or-later. Part of everytrickinthebook, https://everytrick.org/. Copyright © 2026 Studio Julien McHardy (SJMcH) and the everytrickinthebook contributors. See NOTICE.md.
// The Collage (on previews only; "Plan: Collage beta" in DEVELOPMENT.md): tiles for the book's pages and its media items,
// made only from the data the build publishes, publication.json and media.json (CONTRACT.md), as any other frontend
// could make them. Every filtered view is a page of its own, so that its address works without JavaScript:
//   collage/                      everything
//   collage/<section>/            one section (podcasts/, events/ …)
//   collage/<material>/           one kind of material (pages/, images/, audio/, video/, documents/)
//   collage/<section>/<material>/ both
// A combination with no tiles has no page, and its filter is shown but not a link. The tiles of every page are in the
// order of the house seed; assets/collage.js rearranges them by the seed in the address (?seed=…).
import { esc } from '../media-pages.mjs';

export const MATERIALS = [
  { id: 'pages', label: 'Pages', kind: 'Page' },
  { id: 'images', label: 'Images', kind: 'Image', from: 'see' },
  { id: 'audio', label: 'Audio', kind: 'Audio', from: 'listen' },
  { id: 'video', label: 'Video', kind: 'Video', from: 'watch' },
  { id: 'documents', label: 'Documents', kind: 'Document', from: 'read' },
];
const slug = (text) => text.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// The tiles and the filters, from the two files' data. A page's section is the page whose cards lead to it
// (readingOrder's `section`); a section's own page is in it too, and an item is in the sections of the pages it
// appears on in the latest text.
export function collageModel(publication, media) {
  const pages = publication.readingOrder;
  const sectionIds = [...new Set(pages.map((p) => p.section).filter(Boolean))];
  const sections = sectionIds.map((id) => {
    const page = pages.find((p) => p.id === id);
    return { id: slug(page.title), label: page.title, page: id };
  });
  const clash = sections.find((s, i) => !s.id || MATERIALS.some((m) => m.id === s.id) || sections.findIndex((t) => t.id === s.id) !== i);
  if (clash) throw new Error(`the Collage cannot give the section "${clash.label}" an address of its own: rename it or change views/collage.mjs`);
  const sectionOf = new Map(sections.map((s) => [s.page, s.id]));
  const pageSections = (id) => {
    const p = pages.find((x) => x.id === id);
    return [...new Set([sectionOf.get(id), p && sectionOf.get(p.section)].filter(Boolean))];
  };
  const tiles = [
    ...pages.map((p) => ({
      id: p.url || './', url: p.url, title: p.title, material: 'pages', sections: pageSections(p.id),
      thumb: p.thumb, width: p.width, height: p.height,
    })),
    // an item's title, or its caption, or else the title of the first page it is on (a podcast's recording). A
    // recording has no picture of its own: it shows the picture of the page it is on, and can be played on its tile.
    ...media.items.map((it) => {
      const page = pages.find((p) => p.id === it.appearances.find((a) => a.edition === 'latest')?.page);
      const borrowed = !it.thumb && it.kind === 'listen' && page?.thumb ? page : null;
      return {
        id: it.url, url: it.url, title: it.title || it.caption || page?.title || it.name,
        material: (MATERIALS.find((m) => m.from === it.kind) || MATERIALS[1]).id,
        sections: [...new Set(it.appearances.filter((a) => a.edition === 'latest').flatMap((a) => pageSections(a.page)))],
        thumb: borrowed ? borrowed.thumb : it.thumb, width: (borrowed || it).width, height: (borrowed || it).height,
        play: it.kind === 'listen' && it.file ? { file: it.file, duration: it.duration } : null,
        film: it.kind === 'watch' ? { duration: it.duration } : null,
      };
    }),
  ];
  return { tiles, sections };
}

// a length for people: 37:57, 1:02:05
export const clock = (seconds) => {
  const s = Math.round(seconds), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
};
const matches = (tile, section, material) => (!section || tile.sections.includes(section)) && (!material || tile.material === material);
const pathOf = (section, material) => [section, material].filter(Boolean).map((x) => `${x}/`).join('');

function tileHtml(tile, root) {
  const kind = MATERIALS.find((m) => m.id === tile.material).kind;
  const image = tile.thumb ? `<img src="${esc(root + tile.thumb)}" width="${tile.width}" height="${tile.height}" alt="" loading="lazy" decoding="async">` : '';
  // an item opens in the peek view (assets/peek.js), over the Collage, and a film starts playing there; a page is
  // opened itself. A film's tile has a play mark and its length on its picture.
  const peek = tile.material === 'pages' ? '' : ` data-peek="item"${tile.film ? ' data-peek-play' : ''}`;
  const mark = tile.film ? `<span class="collage__length"><svg aria-hidden="true" viewBox="0 0 16 16" width="12" height="12"><path d="M4.5 2.75v10.5l8.5-5.25z"/></svg>${tile.film.duration ? `<span class="visually-hidden">Length </span>${clock(tile.film.duration)}` : '<span class="visually-hidden">Film</span>'}</span>` : '';
  // a recording: a play button beside the link (not inside it), shown by assets/collage.js; without JavaScript, none
  const play = tile.play ? `<button class="collage__play" type="button" hidden data-file="${esc(tile.play.file)}" data-duration="${tile.play.duration ?? ''}" data-title="${esc(tile.title)}" data-item="${esc(root + tile.url)}" aria-label="Play: ${esc(tile.title)}"><svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14"><path class="collage__play-icon" d="M4.5 2.75v10.5l8.5-5.25z"/></svg><span class="collage__play-time">${tile.play.duration ? clock(tile.play.duration) : ''}</span></button>` : '';
  return `<li data-id="${esc(tile.id)}"${tile.play ? ' class="collage__item--plays"' : ''}><a class="collage__tile${tile.thumb ? '' : ' collage__tile--words'}" href="${esc(root + tile.url)}"${peek}>${mark}${image}<span class="collage__words"><span class="collage__kind">${esc(kind)}</span><span class="collage__title">${esc(tile.title)}</span></span></a>${play}</li>`;
}

// Every view of the Collage: { path, title, html }, path relative to collage/ ('' for collage/ itself). arrange is
// assets/collage.js's, so that the build and the browser order the tiles alike; seed is the house seed.
export function collageViews({ publication, media, arrange, seed, script }) {
  const { tiles, sections } = collageModel(publication, media);
  const order = arrange(seed, tiles.map((t) => t.id));
  const byId = new Map(tiles.map((t) => [t.id, t]));
  const arranged = order.map((id) => byId.get(id));
  const count = (section, material) => tiles.filter((t) => matches(t, section, material)).length;
  const views = [];
  for (const section of [null, ...sections.map((s) => s.id)]) for (const material of [null, ...MATERIALS.map((m) => m.id)]) {
    if (!count(section, material)) continue;
    const path = pathOf(section, material);
    const up = '../'.repeat(path.split('/').filter(Boolean).length);
    const root = `../${up}`;
    const chip = (s, m, text, current) => {
      if (current) return `<a class="collage__chip" href="${up + pathOf(s, m) || './'}" aria-current="page">${esc(text)}</a>`;
      if (!count(s, m)) return `<span class="collage__chip" aria-disabled="true">${esc(text)}</span>`;
      return `<a class="collage__chip" href="${up + pathOf(s, m) || './'}">${esc(text)}</a>`;
    };
    const row = (id, label, chips) => `<div class="collage__by" role="group" aria-labelledby="collage-by-${id}"><span class="collage__label" id="collage-by-${id}">${label}</span>${chips.join('')}</div>`;
    const shown = arranged.filter((t) => matches(t, section, material));
    const names = [sections.find((s) => s.id === section)?.label, MATERIALS.find((m) => m.id === material)?.label].filter(Boolean);
    const html = `<div class="collage" data-pagefind-ignore>
<nav class="collage__filters" aria-label="Filters">
${row('section', 'Section', [chip(null, material, 'All', !section), ...sections.map((s) => chip(s.id, material, s.label, s.id === section))])}
${row('material', 'Material', [chip(section, null, 'All', !material), ...MATERIALS.map((m) => chip(section, m.id, m.label, m.id === material))])}
</nav>
<div class="collage__bar">
<p class="collage__count">${names.length ? `${shown.length} of ${tiles.length} tiles: ${esc(names.join(', '))}` : `All ${tiles.length} tiles`}</p>
<button class="collage__rearrange" type="button" hidden>Rearrange</button>
<a class="collage__house" href="./" hidden>House arrangement</a>
<p class="collage__status visually-hidden" role="status" aria-live="polite"></p>
</div>
<ul class="collage__tiles">
${shown.map((t) => tileHtml(t, root)).join('\n')}
</ul>
</div>
<script src="${esc(root + script)}" defer></script>`;
    views.push({ path, title: names.length ? `Collage: ${names.join(', ')}` : 'Collage', html, depth: path.split('/').filter(Boolean).length });
  }
  return views;
}

// SPDX-License-Identifier: AGPL-3.0-or-later. Part of everytrickinthebook, https://everytrick.org/. Copyright © 2026 Studio Julien McHardy (SJMcH) and the everytrickinthebook contributors. See NOTICE.md.
import { esc } from '../media-pages.mjs';

const kinds = { see: 'Image', listen: 'Audio', watch: 'Video', read: 'Document' };

function tile({ url, title, kind, thumb, width, height }, root) {
  const image = thumb ? `<img src="${esc(root + thumb)}" width="${width}" height="${height}" alt="" loading="lazy" decoding="async">` : '';
  return `<li><a class="collage__tile" href="${esc(root + url)}">${image}<span class="collage__words"><span class="collage__kind">${esc(kind)}</span><span class="collage__title">${esc(title)}</span></span></a></li>`;
}

// Consume the same publication and media data that the build makes available as JSON.
export function collageHtml(publication, media, root) {
  const pages = publication.readingOrder.map((page) => tile({ ...page, kind: 'Page' }, root));
  const items = media.items.map((item) => tile({
    ...item, title: item.title || item.caption || item.name, kind: kinds[item.kind] || 'Item',
  }, root));
  return `<div class="collage"><ul class="collage__tiles">${[...pages, ...items].join('\n')}</ul></div>`;
}

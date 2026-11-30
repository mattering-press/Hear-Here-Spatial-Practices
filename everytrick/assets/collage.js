// SPDX-License-Identifier: AGPL-3.0-or-later. Part of everytrickinthebook, https://everytrick.org/. Copyright © 2026 Studio Julien McHardy (SJMcH) and the everytrickinthebook contributors. See NOTICE.md.
// The Collage (/collage/, on previews only; views/collage.mjs writes its pages).
//  * The arrangement: every tile has a key made from a seed and the tile's own address, and the tiles are shown in the
//    order of their keys. The same seed always gives the same order, and a new tile slots in without moving the others
//    relative to each other. The build loads this file to put the tiles of every Collage page in the order of the house
//    seed (COLLAGE in build.mjs), so readers without JavaScript see that arrangement.
//  * "Rearrange" picks a new seed and puts it in the address (?seed=k3x9q2), so the arrangement can be shared; Back and
//    Forward step through the arrangements, and reloading keeps the one in the address. "House arrangement" goes back to
//    the address without a seed.
//  * The Collage switch on every other page of the preview leads back to the view the reader last had here, kept for the
//    visit in sessionStorage ('every-trick-collage'; template.html).
//  * The filters are plain links to the pages the build writes for each section and kind of material; this script only
//    adds the seed to them, so the arrangement follows the reader from one filter to the next.
(function () {
  // FNV-1a, 32 bits: the same number for the same text in every browser and in the build.
  var hash = function (text) {
    var h = 0x811c9dc5;
    for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  };
  var SEED = /^[a-z0-9]{1,16}$/;
  // ids in the order of their keys for this seed; equal keys (very rare) in the order of the ids
  var arrange = function (seed, ids) {
    return ids.map(function (id) { return { id: id, key: hash(seed + '|' + id) }; })
      .sort(function (a, b) { return a.key - b.key || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); })
      .map(function (x) { return x.id; });
  };
  window.everytrickCollage = { hash: hash, arrange: arrange, SEED: SEED };

  var root = document.querySelector('.collage');
  if (!root || !window.history || !history.pushState) return;
  var list = root.querySelector('.collage__tiles');
  var tiles = Array.prototype.slice.call(list.children);
  var byId = {};
  tiles.forEach(function (li) { byId[li.dataset.id] = li; });
  var house = tiles.map(function (li) { return li.dataset.id; });
  var status = root.querySelector('.collage__status');
  var rearrange = root.querySelector('.collage__rearrange');
  var reset = root.querySelector('.collage__house');
  var filters = Array.prototype.slice.call(root.querySelectorAll('.collage__filters a[href]'));
  filters.forEach(function (a) { a.dataset.base = a.getAttribute('href'); });

  var seedOf = function () {
    var s = new URLSearchParams(location.search).get('seed');
    return s && SEED.test(s) ? s : '';
  };
  var fresh = function () {
    var a = new Uint32Array(2);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return (a[0].toString(36) + a[1].toString(36)).slice(0, 6);
  };
  var address = function (seed) {
    var url = new URL(location.href);
    if (seed) url.searchParams.set('seed', seed); else url.searchParams.delete('seed');
    return url.pathname + url.search + url.hash;
  };
  var apply = function (announce) {
    var seed = seedOf();
    var order = seed ? arrange(seed, house) : house;
    order.forEach(function (id) { list.appendChild(byId[id]); });
    filters.forEach(function (a) { a.setAttribute('href', a.dataset.base + (seed ? '?seed=' + seed : '')); });
    reset.hidden = !seed;
    // the view the reader has now, for the Collage switch on the other pages (template.html) to lead back to
    try { sessionStorage.setItem('every-trick-collage', location.pathname + location.search); } catch (e) { /* without it, the switch leads to the Collage as it starts */ }
    if (announce && seed !== shown) status.textContent = seed ? 'Rearranged.' : 'The house arrangement.';
    shown = seed;
  };
  var shown = null;

  rearrange.hidden = false;
  rearrange.addEventListener('click', function () {
    history.pushState(null, '', address(fresh()));
    apply(true);
  });
  reset.addEventListener('click', function (event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    history.pushState(null, '', address(''));
    apply(true);
  });
  window.addEventListener('popstate', function () { apply(true); });
  apply(false);
})();

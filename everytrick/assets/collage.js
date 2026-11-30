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
//  * Recordings play on their tiles: a play button beside the tile's link, and while something is playing or paused, a
//    bar at the foot of the window ("Now playing": play or pause, the title, a link to the item, the time, and × to
//    stop). One recording at a time; it pauses when any other player on the page starts (in the peek view, say). It
//    plays on through Rearrange and the peek view. Choosing a filter loads another page: the recording and its place are
//    kept for the visit in sessionStorage ('every-trick-collage-sound'), and the next Collage page carries on from the
//    same moment, or, where the browser does not let a page start sound by itself, waits in the bar for one press.
//    Without JavaScript the buttons stay hidden and the tile leads to the item's page, which has the player.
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

// Recordings on their tiles, and the "Now playing" bar (see the top of this file).
(function () {
  // (the build runs this file to arrange the tiles, with a document that has no Collage: nothing here runs then)
  if (!document.querySelector('.collage') || typeof Audio !== 'function') return;
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.collage__play[data-file]'));
  var KEY = 'every-trick-collage-sound';
  var audio = new Audio(), current = null, bar = null, barPlay, barTitle, barTime, lastSave = 0;
  audio.preload = 'none';

  var clock = function (seconds) {
    var s = Math.max(0, Math.round(seconds || 0)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return (h ? h + ':' + (m < 10 ? '0' : '') + m : m) + ':' + (r < 10 ? '0' : '') + r;
  };
  var length = function () { return (isFinite(audio.duration) && audio.duration) || (current && Number(current.duration)) || 0; };
  var ICON = { play: 'M4.5 2.75v10.5l8.5-5.25z', pause: 'M4 2.75h3v10.5H4zM9 2.75h3v10.5H9z' };

  function save(force) {
    if (!force && Date.now() - lastSave < 4000) return;
    lastSave = Date.now();
    try {
      if (!current) sessionStorage.removeItem(KEY);
      else sessionStorage.setItem(KEY, JSON.stringify({ file: current.file, title: current.title, item: current.item, duration: current.duration,
        time: audio.currentTime || current.time || 0, playing: !audio.paused, at: Date.now() }));
    } catch (e) { /* without it, the recording stops when the page changes */ }
  }

  function makeBar() {
    bar = document.createElement('div');
    bar.className = 'collage-sound';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Now playing');
    bar.innerHTML = '<button class="collage-sound__play" type="button"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><path/></svg></button>'
      + '<a class="collage-sound__title"></a><span class="collage-sound__time"></span>'
      + '<button class="collage-sound__close" type="button" aria-label="Stop and close" title="Stop and close"><svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14"><path d="m3.5 3.5 9 9m0-9-9 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>';
    barPlay = bar.querySelector('.collage-sound__play');
    barTitle = bar.querySelector('.collage-sound__title');
    barTime = bar.querySelector('.collage-sound__time');
    barPlay.addEventListener('click', toggle);
    bar.querySelector('.collage-sound__close').addEventListener('click', stop);
    document.body.appendChild(bar);
  }

  function show() {
    var playing = current && !audio.paused;
    buttons.forEach(function (b) {
      var mine = current && b.dataset.file === current.file;
      b.classList.toggle('is-current', !!mine);
      b.querySelector('path').setAttribute('d', mine && playing ? ICON.pause : ICON.play);
      b.setAttribute('aria-label', (mine && playing ? 'Pause: ' : 'Play: ') + b.dataset.title);
      b.querySelector('.collage__play-time').textContent = mine ? clock(audio.currentTime || current.time) + ' / ' + clock(length()) : (b.dataset.duration ? clock(Number(b.dataset.duration)) : '');
    });
    if (!current) { if (bar) bar.hidden = true; document.body.classList.remove('has-collage-sound'); return; }
    if (!bar) makeBar();
    bar.hidden = false;
    document.body.classList.add('has-collage-sound');
    barPlay.querySelector('path').setAttribute('d', playing ? ICON.pause : ICON.play);
    barPlay.setAttribute('aria-label', (playing ? 'Pause: ' : 'Play: ') + current.title);
    barTitle.textContent = current.title;
    barTitle.href = current.item;
    barTime.textContent = clock(audio.currentTime || current.time) + ' / ' + clock(length());
  }

  function start(from) {
    // any other player on the page stops: one sound at a time
    Array.prototype.forEach.call(document.querySelectorAll('audio, video'), function (m) { if (!m.paused) m.pause(); });
    var go = function () { audio.play().catch(function () { show(); }); };
    if (from && Math.abs(audio.currentTime - from) > 1) {
      var seek = function () { audio.removeEventListener('loadedmetadata', seek); audio.currentTime = from; go(); };
      if (audio.readyState >= 1) { audio.currentTime = from; go(); } else { audio.addEventListener('loadedmetadata', seek); audio.load(); }
    } else go();
  }
  function load(d) {
    current = { file: d.file, title: d.title, item: d.item, duration: d.duration, time: d.time || 0 };
    audio.src = d.file;
    if ('mediaSession' in navigator && typeof MediaMetadata === 'function') {
      var book = document.querySelector('.site-title');
      navigator.mediaSession.metadata = new MediaMetadata({ title: d.title, artist: book ? book.textContent : '' });
    }
  }
  function toggle() {
    if (!current) return;
    if (audio.ended) start(0); else if (audio.paused) start(audio.currentTime || current.time); else audio.pause();
  }
  function stop() {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    current = null;
    save(true);
    show();
  }

  buttons.forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () {
      if (current && current.file === b.dataset.file) { toggle(); return; }
      load({ file: b.dataset.file, title: b.dataset.title, item: new URL(b.dataset.item, location.href).href, duration: b.dataset.duration });
      start(0);
    });
  });
  ['play', 'pause', 'ended', 'loadedmetadata'].forEach(function (name) { audio.addEventListener(name, function () { save(true); show(); }); });
  audio.addEventListener('timeupdate', function () { save(false); show(); });
  audio.addEventListener('ended', function () { if (current) current.time = 0; });
  // another player starts (play does not bubble, but it is heard on the way down)
  document.addEventListener('play', function (event) { if (event.target !== audio && !audio.paused) audio.pause(); }, true);
  window.addEventListener('pagehide', function () { save(true); });
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', toggle);
      navigator.mediaSession.setActionHandler('pause', toggle);
    } catch (e) { /* not supported */ }
  }

  // the recording the reader had on the last Collage page: it carries on from the same moment if that was a moment ago
  // and the browser lets it; otherwise it waits in the bar
  var saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { saved = null; }
  if (saved && saved.file) {
    load(saved);
    show();
    if (saved.playing && Date.now() - saved.at < 20000) start(saved.time);
    else { audio.preload = 'metadata'; }
  }
})();

# Development and deployment workflow

This repository is the only source for the publication. Since version 0.1 (2026-11-20) the public site is the
static edition built by everytrickinthebook in `everytrick/`; Juncture, which rendered the first version, is
retired and forwards its visitors to the new site.

- Repository: `mattering-press/Hear-Here-Spatial-Practices`
- Production branch: `main`
- Production site: `https://hearhere.matteringpress.org/` (GitHub Pages, built by GitHub Actions from `main`)
- Frozen versions: `https://hearhere.matteringpress.org/v<id>/`, listed in `versions.json`
- Branch previews: open (unlisted) on Cloudflare Pages, or private for a `private-` branch (see "Previews")

## How it fits together

```text
Local feature branch
    | git push origin <branch>
    v
Feature branch on GitHub  ->  preview on Cloudflare Pages
    |
    | review the preview, then merge a pull request
    v
main on GitHub  ->  GitHub Actions build  ->  https://hearhere.matteringpress.org/
```

`main` is always the published working text. Every change reaches it through a pull request from a feature
branch. When the branch was previewed, the commit that was previewed is the commit that is merged.

## Open editorial decisions

Questions about the book's content that wait for the author or the publisher are kept in `EDITORIAL.md`, numbered
(E1, E2 …) and grouped in bundles to send together. A change that raises a question adds it there; an answer moves
it to "Settled", in the same branch as the change it leads to.

## Starting a piece of work

Branch from the latest `main`:

```sh
git switch main
git pull --ff-only origin main
git switch -c <feature-branch>
```

Use a branch name without `/` (for example `walk-page`, not `jules/walk-page`).
Preview addresses are made from branch names, so keep them short and flat. If a tool creates a branch with a slash, push it
under a flat name instead: `git push -u origin HEAD:<flat-name>`.

Longer-running work can live on its own branch and in its own worktree. Bring in changes from `main` with a
merge (not a rebase, because the branch is already pushed):

```sh
git fetch origin
git merge origin/main
```

## Previewing a branch on Juncture (retired)

Until version 0.1 branches were previewed on Juncture as below. Juncture now forwards every page to the new site, so
use the previews instead (see "Previews").

1. Commit on the feature branch and push it: `git push origin <branch>`.
2. Open the page you changed with `?ref=<branch>`:

   ```text
   https://juncture-digital.org/mattering-press/Hear-Here-Spatial-Practices/?ref=<branch>
   https://juncture-digital.org/mattering-press/Hear-Here-Spatial-Practices/essays/walk.md?ref=<branch>
   ```

3. Check it on desktop and on a phone. Internal links keep `?ref=<branch>`, so
   reviewers can click around and stay on the branch.
4. If a change to `custom.css`, `custom.js` or a page does not show up, add
   `&refresh=true` to the URL. Juncture caches the files it fetches from GitHub.

What a preview uses from the branch:

- the Markdown pages, and `custom.css` and `custom.js`;
- Markdown images (`![](/media/…)`), Markdown links and other relative `src` and
  `href` values, which Juncture rewrites to the branch.

What it always takes from `main`:

- `.ve-media gh:…` images and `.ve-header` backgrounds, because the `gh:` syntax
  has no branch;
- the direct-image fallback in `custom.js` and the hard-coded audio URLs;
- any URL built in custom JavaScript that does not use `window.REF`.

So a new image file referenced with `gh:` only appears once it is on `main`.
Reference it as a Markdown image while previewing, or accept the gap and check
it after merging.

A preview URL is public, like the branch itself on GitHub. Do not push anything
that should not be seen.

## Publishing to production

1. Review the pushed branch in its preview (see "Previews"), on desktop and on a phone. The
   publisher may waive the preview for a change; the pull request is still needed.
2. Open a pull request from the feature branch to `main`.
3. Merge it once the preview has been approved, or waived, and the checks on the pull request have passed.
4. Check the production site, `https://hearhere.matteringpress.org/`, once the "Static twin" run on `main` has
   deployed it, a few minutes after the merge.
5. Delete the feature branch on GitHub, which also deletes its previews, and locally.

Never push directly to `main`, and never copy files into `main` by hand. The
pull request is the record of what was published.

## Checking a change locally

`npm run build` and `npm run serve` in `everytrick/` (see "Static twin" below) show the site at `http://localhost:8080/`,
made by the same build as the previews and the public site. Check the pages you changed there before pushing, at
desktop and phone widths. The preview adds only the real hosting.

## Static twin

The static twin is a plain static copy of the whole book, built from the same Markdown with Pandoc,
so that the book does not depend on Juncture alone. Since version 0.1 (2026-11-20) it is the public site,
open to search engines (the `NOINDEX` setting at the top of `everytrick/build.mjs` is off). Existing pages keep
Juncture's syntax, which the build reads; new content may use the Pandoc conventions in `everytrick/CONTRACT.md`.

To build and preview it locally you need Node.js 20.11 or later, Pandoc 3.8 and poppler, which renders the book's PDF
documents (`brew install poppler` on a Mac, `poppler-utils` on Debian and Ubuntu; see "Documents and zines"):

```sh
cd everytrick
npm ci          # once, and again after package-lock.json changes
npm run build   # writes ../_site/ in about ten seconds
npm run build:preview  # the same, with the Media Index's editing view, as on the previews
npm run check   # every internal link and local file in _site/ exists
npm run test:csl  # the house citation style against the style guide's examples
npm run serve   # http://localhost:8080/
npm run serve -- --base /Hear-Here-Spatial-Practices/   # under a path, as on a GitHub Pages address without a custom domain
```

If a page uses a Juncture construct the twin cannot render, the build stops and names the file and
line. Images without alt text are listed as warnings.

The Markdown view: next to every page's `index.html` the build writes `index.md`, the page as clean Pandoc
Markdown with front matter and no Juncture syntax, and `publication.md` at the site root holds the whole
book in reading order with absolute URLs (from `siteUrl` in `build.mjs`). The HTML is built from that
Markdown, so the two cannot drift apart. Every page has a Page / Markdown switch of plain links in its header (see
"Header" below). "Markdown" leads to `markdown/` beside the page: the same header and footer, with `index.md` shown at a reading
width and a link to download it. `publication/` at the root of each edition does the same for `publication.md`, the
whole book; its switch stays on "Markdown", and "Page" leads back to the page the reader came from (a line of
script in the template reads it from the referrer), or to the home page. The format of the Markdown media blocks is in `everytrick/CONTRACT.md`.

The frame of every page:

- **Header.** A bar that is the same on every page and keeps one row at every width from 320 px: the book's title (a
  link to the home page), the menu, and at the right end the tools: the views switch, search and "Aa". The menu is the
  home page's (`README.md`), followed by one entry for the back matter, "about" (its word is `FRAME.menu.backmatter`
  at the top of `everytrick/build.mjs`; see "Plan: back matter"), so five entries for this book; the menus in the
  other pages' `.ve-header` lines are ignored. On wide screens "about" is a menu button that opens a short list: About
  this book (the overview), Contributors & acknowledgements, Colophon, References and media
  (`everytrick/assets/menu.js`): a click, Enter, Space or ↓ opens it on the first entry (↑ on the last), ↑ ↓ Home
  End move, Enter follows a link, and Escape closes it and puts the focus back on the button, as Tab, a click outside
  or the focus leaving do; without JavaScript "about" is a plain link to the overview, `about/`. While one of these
  pages is open, "about" is marked, and in its list that page. Where the whole menu
  does not fit beside the title and the tools, it folds into a menu button (☰, named "Menu") at the start of the tools,
  which opens a panel listing every entry, the list of "about" as an indented group under it (itself a link to the
  overview): opening it moves the focus to its first entry, Escape closes it and puts the focus back on the
  button, and a click or tap outside, or Tab past its last entry, closes it. The button is a `<details>`, so without
  JavaScript it opens and closes all the same. The width at which the menu folds is a container query in
  `everytrick/assets/site.css` ("the menu button"), in rem, so that it follows the reader's text size: this book's bar
  needs 54.7rem with the five entries (875 px at the usual size, measured in Chromium on 2026-11-23; it needed 62.2rem
  with six), so the menu shows from 55.5rem (888 px) and folds below; measure again and change it when the menu
  changes. On phones
  the title and the tools get smaller; at 320 px the title ends in an ellipsis. The views switch is a round-ended pill
  of icons, each a plain link with its name for screen readers and in a tooltip: Page (a sheet) and Markdown (the
  Markdown mark), and on previews Collage (see "Plan: Collage beta"). Below the bar, the page's title, over the picture of its own `.ve-header` line,
  cropped to a band of the same height on every page. A page reached through a card names its section above its title
  (Podcasts, Events), and that section is marked in the menu; a page of the back matter names "About this book", which
  leads to the overview. To give a page its own header picture, change the
  picture in its `.ve-header` line.
- **Search.** A magnifier beside "Aa" leads to the edition's search page, `search/` (see "Plan: search").
- **Settings.** The "Aa" button at the end of the bar opens the reader's settings (`everytrick/assets/settings.js`):
  text size in four steps (90, 100, 115 and 130 per cent; the whole page scales, the text column with it) and colours:
  System (the preset, which follows the reader's device), Light or Dark. The browser keeps the choice
  (`localStorage`), and a line in the template's `<head>` applies it before the page is drawn. The dark colours are
  set in `everytrick/assets/site.css`, below the light ones; the publisher's logo turns white in dark mode.
  Below them, how citations are copied: the citation style (Mattering Press, the preset, APA, Chicago, MLA or Harvard)
  and "Copy citations as" (Formatted, the preset, or Plain text); every Copy on the site follows them (see "Plan:
  copying citations").
- **Footer.** The publisher's logo (the long one; the icon alone on phones), a credit line with the book's title and
  licence, the book's version line with one link, "About this book" (the edition's overview, `about/`, from which the
  colophon with the versions and data, and References and media, are a click away; the publisher, 2026-11-23, in place
  of the links to all versions, the Media Index and the References page), and the toolkit's line. They are set in `FRAME` at the top of `everytrick/build.mjs`, with the logos in
  `media/publisher/`; the `.ve-footer` lines in the pages are ignored.

What is in `everytrick/`:

- `build.mjs`: the build, with its few settings at the top
- `versions.mjs`: reads the version registry (`versions.json` at the repository root), takes each version's text from its Git tag, and matches paragraphs between versions
- `convert.mjs`: turns Juncture's `.ve-*` lines and its raw HTML (audio, iframes, videos) into Pandoc Markdown, and works out each edition's reading order
- `register.mjs`: reads and writes the media register (`media/register.csv`), matches every item on the pages to its line, drafts names for new items, names each item's rights ("In Copyright") and makes the build's checks of the register (see "The media register")
- `documents.mjs`: where a document's pages come from (a PDF of the repository, rendered with poppler, or a zine copied into `media/zines/`), and the text of a PDF, page by page (see "Documents and zines")
- `media-pages.mjs`: the HTML of the item pages' facts, a document's text and download on its page, the Media Index, its editing view and the pages that forward short and former addresses
- `views/collage.mjs`: the Collage's pages, on previews only, made from publication.json and media.json alone; `assets/collage.js` arranges its tiles by seed in readers' browsers, and the build uses its ordering function too (see "Plan: Collage beta")
- `filters/`: Lua filters, one job each. `items.lua` and `to-markdown.lua` are stage 1 (`items` lists the page's media items for the register; `to-markdown` writes the Markdown view); `figures`, `embeds` (players, videos, embeds, and documents: a cover on an essay page, the row of pages on the document's own page), `cards`, `transcript`, `links`, `citations`, `paragraphs`, `cues` (marks transcript paragraphs with their times from a recording's cue file), `margins` and `contract` are stage 2 (Markdown view to HTML and `page.json`)
- `citations.mjs`: prepares the bibliography for `filters/citations.lua`, writes the build's report on citations, the
  HTML of the References page, its downloads and the texts of its Copy menus (see "References and citations")
- `ris.mjs`: turns a CSL-JSON entry into RIS, which Pandoc cannot write, for the References page
- `cite.mjs`: the book's own references, every page and the book in the house style and the other styles, for the pages' Copy citation and How to cite section, the media items, page.json and the tags for Google Scholar (see "Plan: copying citations")
- `csl/`: `mattering-press.csl`, the house citation style, and its test (`csl/test/`); and four styles of the official
  CSL repository, unchanged, for the References page's Copy menus: `apa.csl`, `chicago-author-date.csl`,
  `modern-language-association.csl` and `harvard-cite-them-right.csl` (source, commit and licence in
  `everytrick/NOTICE.md`; to update them, copy them again from a newer commit and change `CSL_COMMIT` in
  `citations.mjs` and the commit in `NOTICE.md`)
- `scripts/to-citation-keys.mjs`: for the switch, shows how the plain-text citations would become Pandoc citations
- `scripts/align.mjs`: times a podcast transcript's paragraphs against its recordings with whisper.cpp, on the editor's computer, and writes the cue files and a report (see "Plan: podcast player and transcript")
- `scripts/number-media.mjs` (`npm run number-media -- <version>`): numbers the media items of a frozen version that have no number yet, in its reading order, and writes the register (see "Freezing a version for review or release")
- `scripts/fetch-stills.mjs` (`npm run fetch-stills`): fetches once, on the editor's computer, a still of every film on Vimeo, YouTube or archive.org, with its length where the site gives it, into `media/stills/` (`stills.json` says where each came from); the build shows them for the films (see "Plan: Collage beta")
- `scripts/fetch-zine.mjs` (`npm run fetch-zine -- <identifier>`): copies a zine's page images from archive.org into `media/zines/<identifier>/`, once, on the editor's computer (see "Documents and zines")
- `template.html`: the HTML around every page. It links the stylesheet and scripts with `?v=` and a hash of their contents, so that browsers fetch them again after every change instead of keeping an old copy
- `assets/`: `site.css` (colours, fonts and spacing are set at its top), `search.js` (the search page; see "Plan: search"), `place.js` (keeps the reader's place for the search page's ×), `zoom.js` (the pictures' Zoom buttons, the zoom viewer and the pause button of animations, and the documents' Open buttons and their viewer, in a dialog or on the document's own page; see "Plan: image display and the zoom viewer" and "Documents and zines"), `player.js` (the podcast player and its docked bar; see "Plan: podcast player and transcript"), `citations.js` (the citations' popups), `copy.js` (copying for the scripts below: the reader's citation settings, the clipboard and the status line), `cite.js` (Copy quote, Cite, How to cite in the reader's style, the media items' citations and the popups' Copy buttons; see "Plan: copying citations"), `paragraphs.js` (copies a paragraph's link; points the version notice at the passage being read), `margins.js` (sets margin notes in the margin on wide screens), `media-index.js` (the Media Index's filters, and the editing view's fields, checks and change sheet), `menu.js` (the header's menu button, and the back matter's entry and its list), `references.js` (the References page's Copy buttons and their menu), `peek.js` (the peek view, which shows a section of another page over the page being read; see "Plan: the peek view")
- `images.mjs`: resized images (each zoomable picture in several widths for `srcset`) and the tiles for zooming; an animated GIF becomes an animated WebP and a still; each page of a document gets tiles and two widths (400 and 800 px)
- `audio.mjs`: reads the length of an MP3 from the file, for the podcast players
- `check.mjs`, `serve.mjs`: the link check (including every page of every document; it also confirms that every
  edition has its search index, its overview of About this book and its References and media, and its References' downloads, with the downloads and the Copy menus' texts, each with every
  work) and the local server
- `CONTRACT.md`: the `page.json`, `publication.json` and `media.json` files that other frontends can read, the paragraph rule and the media items
- `package.json`: the toolkit's name and version (see "Versions of the book and of everytrick" below)
- `CHANGELOG.md`: every version of the toolkit and what changed in it

GitHub Actions (`.github/workflows/static-twin.yml`) builds and checks the twin on every push and pull
request, and uploads every pushed branch as a preview (see "Previews"). It installs Pandoc and poppler, and fetches the
whole history with its tags, so that it can build the frozen versions. On `main` it also deploys `_site/` to GitHub
Pages, which serves it at `https://hearhere.matteringpress.org/` (the deploy is skipped if Pages is not enabled
with "GitHub Actions" as its source). `_site/` is never committed. On every branch but `main` its build step sets
`EVERYTRICK_PREVIEW=true`, which adds the Media Index's editing view (`/media-index/edit/`, see "The media
register") to the build; a build of `main`, which is what GitHub Pages publishes, never has it. `npm run
build:preview` (or `EVERYTRICK_PREVIEW=true npm run build`) does the same locally.

### The media register

Every picture, recording, video and document of the book is a media item with a permanent number (the plan:
"Plan: media register, item pages and the Media Index"; the details: "Media items" in `everytrick/CONTRACT.md`).
The items are listed in `media/register.csv`, one line each, which GitHub shows as a table you can search. The
columns are `number`, `kind` (`see`, `listen`, `watch` or `read`), `name`, `source` (the file in the repository, or the
address elsewhere), `since` (the version it entered with), `credit`, `rights`, `rights_note`, `cite_as` (how to cite
the item's own source), `title`, `former_names` and `former_sources`. Captions and alt text stay in the pages; the
register holds only what the pages cannot.

What readers see: every caption starts with the item's number, a small pill that leads to the item's own page
(`/see/boulder-font/`); a recording has a small caption line below its player with its number and title. The zoom
viewer shows the number before the caption. Each item's page shows the item, its caption, its credit, its rights and
how to cite its source, every place it appears, the version it entered with, when it was first published and when its
file last changed, where it is stored and served from, and its files. `/37/` forwards to item 37's page. The Media Index, the second part of References and media (`/about/bibliography-and-items/#media`, shared by every edition and shown on each edition's page; `/media-index/` forwards there), lists every
item, with its credit and rights, and filters by kind and by where items are served from; `media.json` holds the same
list as data. Credit, rights and source are shown only when they are filled in: no public page says that one is
missing, not evaluated or unknown (the publisher, 2026-11-23). Only the editing view's checks say what is missing.

How editors change it, on a branch like any other change:

- **Rename an item:** change its `name` and add the old name to `former_names` (separate several with spaces). The old
  address keeps forwarding to the new one. A name is lower-case letters and digits with hyphens (`boulder-font`), and
  each name, current or former, is used once in the book.
- **Credit an item:** write the whole credit in `credit`, exactly as it should show, for example `Photo: Jane Doe`. It
  appears after the caption wherever the item is shown, and on its page. Permission letters and contact details stay
  out of the repository, which is public.
- **Give an item's rights:** write in `rights` the address of a statement of rightsstatements.org, such as
  `http://rightsstatements.org/vocab/InC/1.0/` (In Copyright), or of a Creative Commons licence, such as
  `https://creativecommons.org/licenses/by/4.0/` (CC BY 4.0), CC0 or the Public Domain Mark. The item's page shows its
  name, "In Copyright" or "CC BY 4.0", linked to the address. Fill it in only when the rights are clear, and otherwise
  leave it empty: never write Copyright Not Evaluated or Copyright Undetermined, which the build refuses. `rights_note`
  holds a few words or a link, shown after the rights (item 1 links to the Historic England Archive's terms for using
  its images). Permission letters and contact details stay out of the repository.
- **Say how to cite an item's source:** `cite_as` holds how to cite the item's own source in the house style, with
  what is known of its maker, title, date and holder, for example
  `Clarke Fitzgerald, ‘The Plumb Line and the City’ (1971), Coventry Cathedral`. The item's page shows it as "Source".
  Never guess a maker or a date: leave it empty instead.
- **Title an item:** only for an item whose pages give it no caption (an embedded film, the zines on archive.org): its
  `title` names it in the Media Index and on its page, and for a video or an embed also in its caption line.
- **Replace a file or an address:** write the new one in `source` and add the old one to `former_sources` (a space
  inside a path is written `%20`). The item keeps its number and its address, and the versions that used the old file
  still find it.
- **New items** need no line: the build drafts a name from the caption and shows a dashed "new" pill until the next
  version is frozen. To choose a name before then, add a line with `number` and `since` left empty.
- **Describe a picture at length** (optional): for a picture that carries an argument, such as an artist's map or an
  archive photograph, write a block directly after it in the page (after its `.ve-media` line too), with one or more
  paragraphs, and who wrote it in `by` (which may be left out):

  ```markdown
  ::: {.description by="Jane Doe"}
  What a reader who cannot see the picture needs to follow its argument.
  :::
  ```

  The page shows a quiet "Description by Jane Doe" under the caption, which opens to the text; the item's page shows it
  in full below the picture. It is never numbered as a paragraph. A picture without one shows nothing, and no check
  asks for one. After a gallery it belongs to the gallery's last picture; after anything that is not a picture the
  build stops.
- **Numbers** are never typed by hand: `npm run number-media -- <version>` gives them when a version is frozen (see
  "Freezing a version for review or release"). A number never changes and is never given again, also when its item
  is withdrawn: never delete a line.

The build stops, with a message saying what to do, when a registered item's file has gone from the repository and
from every frozen version, when a numbered item is on no page any more (its file or address changed), when two items
share a name, when an item of a frozen version has no number, or when an item's rights are not the address of a
rightsstatements.org statement or a Creative Commons licence.

**The editing view** (`/media-index/edit/`, on previews only, never on the public site) is the Media Index with fields
for each item's name and credit, its rights (a choice of the common rightsstatements.org statements and Creative
Commons licences, which writes the address, or any other such address typed in) and their note, how to cite its
source, the caption and alt text of each place it appears in the latest text (for a picture also a long description and
who wrote it, both optional), and a comment. Beside each item, checks
follow what you type: no alt text, alt text that repeats the caption, no credit, no rights (or an address that is not
a statement or a licence), no source to cite, used on no page, and a name that is not allowed or already taken. These
checks are the only place that marks what is missing; a long description is never asked for. Your edits stay in your browser, also when you reload the page;
nothing is saved anywhere else. When you are done, "Hand over changes" opens a sheet that lists only what changed, item
by item ("caption on Hear Here Podcast: Catherine Hahn (essays/catherine_hahn.md): “…” → “…”", "rights: (empty) →
“http://rightsstatements.org/vocab/InC/1.0/” (In Copyright)", and the comments), with Copy and Download (.md); someone
applies it on a branch; a long description is in it only when one is filled in, as the block to write after the
picture. "Clear all edits" puts every field back as the pages and the register have it.

**First published and last changed.** Each item's page says when the item was first published, the day of the earliest
commit in which a page (`README.md`, `essays/*.md`) refers to its file or address, current or former, and when its file
last changed, the day of the latest commit that changed it (current or former; for a zine, the folder of its copied
pages). An item served from elsewhere (YouTube, Vimeo, the BBC, archive.org) has only the first. Both are read from
the Git history at every build (`everytrick/history.mjs`, two passes over the history for all items); GitHub Actions
fetches the whole history. A shallow clone has no dates: the item pages leave the rows out and the build says so in its
warnings. To date an item's earlier file correctly, list it in `former_sources`.

### Documents and zines

A document is a media item of kind `read` whose pages the build shows as pictures, in the zoom viewer (the plan:
"Plan: documents and zines"; the data: "Documents" in `everytrick/CONTRACT.md`). There are two kinds:

- **A PDF in the repository**, such as the walk's booklet (`media/events/walking_sitting_sketching.pdf`), linked from an
  `::: {.embed}` block (or, in Juncture's syntax, a `<figure class="pdf-embed" data-repo-pdf=…>`). At every build poppler
  renders its pages at 250 dpi (`pdftoppm`) and reads its text page by page (`pdftotext`): each block of text on a page is
  a paragraph, or several where a short line ends a sentence (a line of dialogue); a hyphen at the end of a line is kept
  (`non-visible`); the page's number at its foot is left out. To change the booklet, replace the PDF (keeping its name, or
  as "Replace a file or an address" says in "The media register" above) and build. The PDF itself is the download.
- **A zine on archive.org**, such as the Experimental Zine Index, embedded with archive.org's reader
  (`https://archive.org/details/<identifier>/mode/2up`), whose pages have been copied into `media/zines/<identifier>/`
  (`page-001.jpg` …, and `zine.json`, which says where they came from and when). The register's source stays the
  archive.org address: the item is archive.org's, which keeps the original, and the download leads there. Its text is
  not shown, because archive.org's text recognition cannot read a flattened zine reliably; it shows its caption or
  title, and later a description written by an editor.

A `read` item that is neither (another site's reader) stays an embed, as before.

**Fetching or refreshing a zine.** On your own computer, in `everytrick/`, run `npm run fetch-zine -- <identifier>`,
the part of the zine's archive.org address after `/details/` (`npm run fetch-zine -- trauma-body-and-home`; add
`--dry-run` to see what it would fetch). It downloads the item's "Single Page Processed JP2 ZIP" (about 12 MB), checks it
against the MD5 that archive.org lists, leaves out any page that archive.org's scandata marks as not part of the book,
and writes each page as a JPEG at full size and quality 85, replacing the pages that were there. On a Mac it needs only
what macOS has (`sips` reads the JPEG 2000 pages), and OpenJPEG for the pages `sips` cannot read, such as blank pages
stored as palette images (`brew install openjpeg`); elsewhere it needs OpenJPEG and unzip (`sudo apt-get install
libopenjp2-tools unzip` on Debian and Ubuntu). Commit `media/zines/<identifier>/` on a branch and build: the build makes
the tiles and the smaller images. To correct a zine, correct it on archive.org and run the script again. The build never
fetches anything from archive.org.

**Adding a document.** Put the PDF in `media/` and link it from a page in an `::: {.embed}` block (the link first, then
the caption), or, for a zine on archive.org, embed its reader and fetch its pages as above. It gets its number when the
next version is frozen, like any other item.

### Paragraph numbers

Every reading paragraph has a number, shown small in the left margin, so that readers and reviewers can cite a
passage as "para. 12". Hovering over a paragraph, or reaching its number with the Tab key, shows a ¶ beside the
number: clicking it copies a link to that paragraph, and on a frozen version the link carries the version
(`…/v0.9-review2/essays/aya_nassar/#p12`). A link to a paragraph highlights it for a moment when it opens.

What gets a number is decided by the text alone, never by the design, so the numbers stay the same whenever the
site is rebuilt:

- every paragraph of text gets the next number, including paragraphs in quotations and each turn of speech in a
  transcript;
- a list counts as one paragraph and gets one number, however many items it has;
- headings, pictures and their captions (and their long descriptions), audio and video players, picture galleries, the
  cards that lead to other pages, notes in the margin, the reference list at the end of a chapter, and the header and
  footer get no number;
- a paragraph that holds only a timecode such as `[00:10:13]`, or only a picture, gets no number;
- a short line on its own, such as **Addendum** or `[music]`, is a paragraph like any other and gets a number.

The precise rule is in `everytrick/CONTRACT.md` ("Paragraph numbers"). A rule never changes once a version has been
frozen with it, because that version would be renumbered: a new rule comes with a new contract version, and each
frozen version keeps the rule it was frozen under (`contract` in `versions.json`). Version 0.1 is numbered by
contract 0.3, which gave each list item its own number. Contract 0.6 (every_trick_in_the_book 1.14.0) added long
descriptions to the blocks that get no number; no page had one before, so no number changed. Contracts 0.7 and 0.8
(everytrickinthebook 1.15.0 and 1.16.0) keep 0.6's rule. The build prints how many paragraphs each page has. To hide the
numbers (the ¶ link stays), set `--paragraph-numbers: 0` at the top of `everytrick/assets/site.css`.

### Versions and the version stamp

The book's versions are listed in `versions.json` at the root of the repository. The site's root always shows the
current text, labelled "Latest text, unreleased". Each listed version is built as well, at its own address,
`/v<id>/` (for example `/v0.9-review2/essays/aya_nassar/`), from the text of its Git tag but with the current toolkit,
so all versions share the current design; each keeps the paragraph rule it was frozen under. Pictures, video and other media are stored once
and shared by all versions; a version adds only its pages, about 1.5 MB. A media file that a tag uses but that is
no longer in the repository is taken from the tag.

Every page of a frozen version starts with a notice: "You are reading version 0.9, second peer review, frozen on
20 November 2026. Read the latest text." For an older release, the notice points to the newest release instead.
Its link goes to the same page in the newer text and, where it can, to the same passage: the build matches each
paragraph to the newer text by its words (the same text, or text that shares most of its word pairs), and the
link follows the paragraph in the address or the one the reader last scrolled to. A paragraph that was deleted
or rewritten beyond recognition leads to the nearest paragraph before it that was matched.

Every page's footer shows the book's version and its date, with a link to the edition's "About this book" (`about/`),
whose "Versions and data" names the version and links to `/versions/`, which lists every version.
The line below it names the version of everytrickinthebook that built the page (see "Versions of the book and
of everytrick"), and the contract of the book's data ("contract 0.10", linked to `everytrick/CONTRACT.md`; the
publisher, 2026-11-24). The colophon's Versions and kit lists all three, text, kit and data. The same stamp, `version` for the book and `everytrickinthebook` for the toolkit, is in `publication.json`, every
`page.json` and the front matter of the Markdown view.

Each entry in `versions.json` has:

| field | meaning |
|---|---|
| `id` | the version in the address, e.g. `0.9-review2`: a digit first, then letters, digits, dots and hyphens |
| `tag` | the Git tag that holds its text, e.g. `v0.9-review2` |
| `label` | how pages name it, e.g. `Version 0.9, second peer review` |
| `date` | the day it was frozen or released, e.g. `2026-11-20` |
| `status` | `review` (frozen for peer review) or `release` (published) |
| `contract` | the contract current when it was frozen (`CONTRACT` in `everytrick/build.mjs`, e.g. `0.8`): its paragraph rule numbers this version, so its numbers never change |
| `annotations` | `hypothesis` to open its pages for annotation with Hypothesis (below), otherwise `none` |
| `hypothesisGroup` | the ID of the private Hypothesis group for its reviewers |

Hypothesis is loaded only on the pages of a version whose `annotations` is `hypothesis`, never on the latest text
or on a release, and its sidebar starts closed. With `hypothesisGroup` set, the client is configured with
`groupsAllowlist`, so its group menu offers only that group (and no "Public"). This does not admit anyone: a
reviewer must be a member of the group to see or post in it.

### Versions of the book and of everytrick

The book and everytrickinthebook, the toolkit that builds it, have separate version numbers. The site never
shows one without saying which it is: the book's version is written with its label, the toolkit's with its name.

The toolkit's name is one word in lower case, everytrickinthebook, and everytrick for short, the same in prose, in
its web address (`everytrick.org`, with `everytrickinthebook.org` leading to it) and on GitHub
(`github.com/everytrick/everytrickinthebook`); the footer credit links to `everytrick.org`. Agreed with the publisher on 2026-11-23, because hyphens are ugly in
an address and confusing beside the underscores the name had; until 1.14.0 it was every_trick_in_the_book, in
`every_trick/`. The history keeps the old name: the changelog's earlier entries, the contract's earlier versions and
frozen versions such as version 0.1. The keys under which a reader's browser keeps their settings and place still
begin with `every-trick-`, so that nobody loses them; readers never see these keys.

| | the book | the toolkit |
|---|---|---|
| follows | the text | the design and what the pages do |
| written | `Version 0.1, first public version` (its `label`) | `everytrickinthebook 1.0.0`, never "version 1.0.0" alone |
| set in | `versions.json`, each version with its Git tag (`v0.1`) | `version` in `everytrick/package.json` |
| what changed | the text of each frozen version, online at `/v<id>/` | `everytrick/CHANGELOG.md` |
| on the site | the footer's version line, the version notice, `/versions/` | the footer's credit line, linked to the toolkit's home and to `everytrick/CHANGELOG.md` |
| in the data | `version` in `page.json`, `publication.json` and the Markdown view | `everytrickinthebook` in the same files |

Every version of the book is built with the current toolkit, so a frozen version keeps its text but takes on the
current design.

A change to the toolkit bumps its version and adds an entry to its list of changes, in the same commit:

1. In `everytrick/`, run `npm version <minor|patch> --no-git-tag-version` (it updates `package-lock.json` too):
   - `1.x.0`, the minor number, when what readers see or what the pages do changes: the template, the stylesheet,
     the scripts, or the HTML the filters write;
   - `1.x.y`, the patch number, for fixes that change nothing a reader sees: the build, its checks, its report;
   - `1.0.0` marked the switch from Juncture to the static edition (20 November 2026).
2. Add the version at the top of `everytrick/CHANGELOG.md`: its number as the heading, the date, and what changed, in a
   few plain sentences written for editors and readers rather than developers.

The footer's two links are set at the top of `everytrick/build.mjs`: `TOOLKIT_HOME`, the toolkit's home, and
`TOOLKIT_CHANGES`, its list of changes. The format of `page.json` and `publication.json`, and the paragraph rule,
have their own version, `CONTRACT` in `build.mjs` and `everytrick/CONTRACT.md`.

### Freezing a version for review or release

Freezing a version gives its text a permanent address. The text is taken from a Git tag, so later changes on
`main` do not reach it. Only the owner decides to freeze a version.

1. Make sure the text to freeze is on `main` and its build is green.
2. Tag that commit and push the tag (tags are never moved or deleted once pushed):

   ```sh
   git switch main
   git pull --ff-only origin main
   git tag -a v0.9-review2 -m "Version 0.9, second peer review"
   git push origin v0.9-review2
   ```

3. On a new branch, add the version to the `versions` list in `versions.json` (the `example` there shows the
   fields), then build and check locally:

   ```json
   {
     "id": "0.9-review2",
     "tag": "v0.9-review2",
     "label": "Version 0.9, second peer review",
     "date": "2026-11-20",
     "status": "review",
     "contract": "0.8",
     "annotations": "hypothesis",
     "hypothesisGroup": "<group ID>"
   }
   ```

4. Number the version's new media items. In `everytrick/`, run `npm run number-media -- 0.9-review2` (with
   `--dry-run` first to see what it will do, without writing). Every item of the version that has no number yet gets
   the next one, in the version's reading order, with `since` set to the version; an item without a line in
   `media/register.csv` gets one, with a name drafted from its caption: check those names now, since they become
   permanent addresses (see "The media register"). Build and check again (the build stops if an item of a frozen
   version has no number), and commit `media/register.csv` together with the version's entry in `versions.json`.
5. Push the branch, open a pull request, and merge it when the build is green. Once GitHub Pages is enabled, the
   version appears at `/v0.9-review2/`.

For a review with Hypothesis, before step 3:

1. Sign in at `https://hypothes.is`, open "Groups" and create a private group (for example "Hear Here, second
   review").
2. Its invite link looks like `https://hypothes.is/groups/<ID>/<name>`; the `<ID>` part is the group ID for
   `hypothesisGroup`.
3. Send the reviewers the invite link and the address of the frozen version. Each reviewer needs a free
   Hypothesis account, joins the group through the invite link, then opens the frozen version, opens the sidebar
   (the arrow at the right edge) and logs in. Their annotations go to the group, which only its members can read.
   Reviewers should use this sidebar, built into the page, rather than the Hypothesis browser extension, so that
   the group setting applies.

To end the annotation period, set `annotations` to `none` in a later commit; the annotations stay in the group.
To retract a version, remove its entry; its address then stops working, so do this only for a mistake.

### References and citations

The book has one bibliography, `references/bibliography.json` (CSL-JSON), with every work that a chapter's reference list
names, entered once. Keys are the first author's surname and the year in plain ASCII (`becker2007`, `puigdelabellacasa2017`),
with a letter where one author has two works in a year (`stengers2005a`); a web page without author or date is keyed by
its site (`jacobinnd`). Each entry's `custom.typed` records where it is typed (page and text as Pandoc reads it). The
house style is `everytrick/csl/mattering-press.csl`, adapted from the MHRA styles of the official CSL repository; its header
lists the changes, and `npm run test:csl` checks it against the style guide's examples.

During the parallel run the essays keep their typed citations and reference lists, and the build links them:

- citations such as `(Becker, 2007)`, `(Becker 2007: 74)`, `(Puwar and Sharma, 2012; Stengers et al, 2014)` and years in
  brackets whose author is named in the sentence (`Fryer (1984)`, `(2017:147)`) are matched by surname and year. The text
  in the brackets becomes a link, and the reference, formatted in the house style, opens in a popup on hover, keyboard
  focus or tap. Without JavaScript the link goes to the reference;
- a link goes to the entry in the page's own typed list, or, when the page cites a work its list does not have, to the
  work's entry on the References page of the same version (below);
- the build prints, per page, the citations found, linked and not matched (with file, line and a hint), the years in
  brackets it read as dates, the paragraphs of typed lists that are not bibliography entries, and the entries no page
  cites; and, for each version, how many citations lead to their page's own list and how many to the References page.
  Correct the essay, or add the work to the bibliography, and build again.

The References, the first part of References and media (`/about/bibliography-and-items/`; `/references/` forwards there,
keeping the fragment), list every work in the bibliography once, formatted in the house style and in
the order of its reference lists (by author, then year), each with an anchor made from its key
(`/about/bibliography-and-items/#hall2001`).
Under each work: every passage that cites it, as page title and paragraph ("Introduction, para. 12"), linked to the
citation itself (`/essays/introduction/#cite-hall2001-1`), and every page whose typed list includes it, linked to the
entry there. Each frozen version has its own (`/v0.1/about/bibliography-and-items/`), because which passages cite a work, and their
numbers, differ between versions. The menu's "about" leads to References and media of the version being read. All the references are
formatted in one citeproc run over the whole bibliography, so the year letters (Stengers 2005a and 2005b) are the
book's, on the References page and in the popups alike; the typed lists show what their authors typed (Podcasts types
"Stengers (2005)" for 2005a). When generated lists replace the typed ones, they must keep the book's letters: citeproc
run on one page's list alone gives 2005a no letter where 2005b is not on the same page.

Copying and downloading (the publisher, 2026-11-23): beside each work on the References page a Copy button copies the
reference in the citation style the reader has chosen in the settings ("Aa"): Mattering Press' house style (the
preset), APA (7th edition), Chicago (author-date), MLA (9th edition) or Harvard (Cite Them Right), as formatted or
plain text, also chosen there (see "Plan: copying citations"), and the status line at the foot of the window says
what was copied ("Copied: APA"). BibTeX and RIS are in the downloads, and in each page's How to cite section for the page itself. The house style is the reference as the page shows it, with the book's
year letters. The other four are made at build time by citeproc with the official CSL repository's styles in
`everytrick/csl/` (`formatReferences` in `citations.mjs`), each in the locale its guide is written for (Harvard in
British English, the others in American), with their year letters and their dashes for a repeated author switched
off: each work is given as it stands on its own, as a reference manager copies one, because a letter such as 2005a only
tells two works of this book apart. BibTeX is Pandoc's (`-t bibtex`, with the DOI and the date accessed added, which
it leaves out), RIS comes from `everytrick/ris.mjs`. The texts are in `references/formatted.json` beside the page,
which `everytrick/assets/references.js` loads only when the reader first comes to a Copy button; the buttons are made
by that script, so the page stays light, they are in no search index, and without JavaScript there are none. The explainer at the top of the page links the whole bibliography to download, as
`references/bibliography.bib` (BibTeX), `references/bibliography.ris` (RIS) and `references/bibliography.json`
(CSL-JSON, without the build's `custom` field), in each edition's own `references/` folder, beside its References page:
an edition's bibliography comes from its own tag, as its References page does. `npm run check` confirms that each has
every work. The formats of these files are in `everytrick/CONTRACT.md`.

At the switch to the static edition, `node scripts/to-citation-keys.mjs` prints the change that turns the typed
citations into Pandoc citations (`[@becker2007, p. 74]`, `[-@fryer1984]` where the author is named in the sentence) and
replaces each typed list with the list that citeproc generates. It is a dry run: it prints a diff and changes nothing.

### Back matter: About this book

The back matter closes the book in every edition (the plan: "Plan: back matter"; the data: "Back matter" in
`everytrick/CONTRACT.md`). Readers know it as About this book, and never see the words "back matter", which stay the
term in the code and these notes. Its overview, `/about/` (and `/v0.1/about/`), has a short paragraph and a line for
each of its three parts; the build writes it from `BACKMATTER` at the top of `everytrick/build.mjs`. Its sources are in
`about/` at the root of the repository:

- `contributors.md`: Contributors & acknowledgements, `/about/contributors/`, a page of the book like the essays,
  numbered and searched. It was `essays/contributors.md` until 23 November 2026; `/essays/contributors/` forwards to
  it, and version 0.1 keeps it where it was.
- `acknowledgements.md`: the author's own thanks, added to that page under the heading "Acknowledgements", numbered and
  searched with it. Write them below the comment in the file; while it holds only the comment, the page has no such
  section.
- `colophon.md`: the Colophon, `/about/colophon/`: "Making this book", Mattering Press' standard opening ("Books contain
  multitudes. … We would like to thank", for the author to finish), and "Mattering Press", the publisher's statement,
  both numbered and searched. The build adds below them the book's licence and "Versions and kit". It gives its title
  in a YAML front matter (`title: Colophon` between two `---` lines at its start), which any page may use instead of a
  `.ve-header` line.
- `colophon-note.md`: the publisher's own sentences for "Versions and kit", optional. Write them below the comment in
  the file; while it holds only the comment, they show nothing.

References and media, `/about/bibliography-and-items/`, is made by the build from the bibliography and the media
register (see "References and citations" and "The media register"). The addresses used before 1.16.0 forward to the
new ones, keeping the fragment where there is one: `/references/` (whose downloads stay where they are),
`/media-index/` (to `#items`; its editing view stays at `/media-index/edit/`), and the preview's `/back-matter/…`.

To add a page to About this book, put it in `about/` and add it, with its line for the overview, to `BACKMATTER.pages`
in `everytrick/build.mjs`, which sets the order. To change the menu's word, change `FRAME.menu.backmatter` there, and
measure the bar again (see "Header" above).

## Previews

Every push to any branch also uploads that branch's build to Cloudflare Pages as a preview. Previews are open: anyone
with the address can look, without signing in, as anyone can read the branch's Markdown on GitHub. A branch whose name
starts with `private-` gets a private preview instead, behind Cloudflare Access, for the rare case that needs one.
Previews are throwaway: they are not versions, never enter `versions.json`, and are deleted with their branch.

- **Where:** each branch has a stable address showing its latest push, `https://<branch>.hearhere-preview.pages.dev`
  (`hearhere-private` for a private branch), and every push also gets its own address that stays as it was until
  deleted, for comparing iterations side by side. The workflow run's summary on GitHub lists both.
- **Who can see them:** an open preview, anyone with its address. Addresses are made from branch names, which are
  public on GitHub, so an open preview is unlisted, not hidden. A private preview, only the email addresses on that
  project's Access list: a visitor enters their email and receives a one-time code; no account or password is needed.
- **Search engines:** every preview is sent with `X-Robots-Tag: noindex, nofollow` (a `_headers` file uploaded with
  it, never with the public site), so search engines leave previews out even if a link to one is posted somewhere.
- **Editing view:** a preview also has the Media Index's editing view, `/media-index/edit/` (see "The media
  register"), which the public site never has: the workflow builds it only for branches other than `main`.
- **Cleanup:** deleting a branch on GitHub deletes its previews (`.github/workflows/preview-cleanup.yml`). Old
  previews of a branch that is kept can be deleted by running that workflow by hand.
- **Setup:** the repository secrets `CLOUDFLARE_API_TOKEN` (an account token with only "Cloudflare Pages: Edit",
  renewed yearly) and `CLOUDFLARE_ACCOUNT_ID`. The first push creates the open project `hearhere-preview`, whose
  production branch is one that never deploys, so every deployment, `main` included, is a preview. Its Access policy
  for preview deployments is off (Workers & Pages, `hearhere-preview`, Settings, General).
- **Private previews, set up once before the first `private-` branch:** in the Cloudflare dashboard, Workers & Pages,
  create a project named `hearhere-private` (Direct Upload) with production branch `cloudflare-production-unused`;
  then in its Settings, General, enable the Access policy for preview deployments, and in Zero Trust, Access,
  Applications, set the policy of the application this created to allow the email addresses of the people who may
  see it. The workflow never creates this project: a `private-` branch is not previewed until it exists, and a
  private preview that opens without signing in is deleted at once and the run fails.
- **Confidentiality:** the repository is public, so a branch's Markdown can be read on GitHub, `private-` branches
  included. A private preview hides the rendered site, not the source; embargoed material needs a separate private
  repository.

## Licences and collaboration with other presses

Agreed with the publisher on 2026-11-27, before inviting a first other press (Jeff Pooley, mediastudies.press) to
use everytrickinthebook and contribute to it. The legal wording is in `everytrick/NOTICE.md`; this section records
what was decided and why.

- **The toolkit is under the GNU AGPL, version 3 or later** (everytrickinthebook 1.26.0), in place of the Mozilla
  Public License 2.0. The aims: open source and copyleft; other small presses can use and adapt it freely; whoever
  changes what it does shares the change, also when they host it as a service; a company cannot build a closed
  product from it. A licence that forbids commercial use was considered and set aside: it is not open source, and
  it would put presses that sell books in doubt.
- **The Mozilla licence was public from 23 to 27 November 2026** and cannot be withdrawn from anyone who took a
  copy then. No frozen version of the book carries it. The history is not rewritten.
- **A press's books, configuration and styling stay its own** (an additional permission in `NOTICE.md`). What the
  toolkit does is shared; how a press's books look is not.
- **The credit stays**: every site made with the toolkit keeps the line naming everytrickinthebook by SJMcH,
  linked to everytrick.org (an additional term under the AGPL's section 7(b)). The names everytrickinthebook,
  everytrick and SJMcH remain the studio's.
- **Copyright**: Studio Julien McHardy (SJMcH) and the everytrickinthebook contributors; should the studio cease
  to exist, Julien McHardy. Julien McHardy is named as the toolkit's founder and maintainer.
- **Contributions carry a sign-off** (the Developer Certificate of Origin, `git commit -s`) and no contributor
  agreement: contributors keep their copyright. This gives up selling closed licences of the toolkit, on purpose;
  the studio can still earn from setup, design, support, commissioned features and its own designed styles.
- **Contributors are named** in `everytrick/CONTRIBUTORS.md` and on everytrick.org, once there are any.
- **The designed styles, `sjmch/styles`**, are the studio's own and licensed by arrangement, in place of "free for
  non-commercial use": a university press is non-commercial and would otherwise get them free.
- **The book's repository** says at its root (`LICENSE.md`) which licence covers which part.

Not yet built, and needed before a second press can use the toolkit without changing its files. To be built with
the first contributor's book, so that what becomes a setting follows from a real second book (the publisher,
2026-11-27):

- the toolkit in its own repository (`github.com/everytrick/everytrickinthebook`), with each book pinning a version;
- a book's settings (now `FRAME`, `siteUrl` and others at the top of `everytrick/build.mjs`) in a file of the
  book's repository, and the places in the toolkit that name Mattering Press or *Hear Here* taken out;
- a press's look in a style sheet of its own, apart from the default style;
- a list in the book's settings of the parts it switches on.

Also to do when this is merged: the README of `github.com/everytrick/everytrickinthebook` and everytrick.org
still name the Mozilla licence and ask people to get in touch before sending changes.

## Plan: Collage beta

Agreed with the publisher on 2026-11-28. Merge in small pull requests behind the preview switch; the work does
not freeze or renumber the book. On previews, `/collage/` is a build-generated grid of the working copy's pages and
the site's media items. Its links and images work without JavaScript, and the header's view switch leads to it.
Both the page and the link are absent from the production build.

`everytrick/views/collage.mjs` renders the publication and media contract data. Items' thumbnail URLs and dimensions
were added in contract 0.12, each page's section and picture in contract 0.13. Keep future views, such as Tapestry,
as separate consumers of that data. The publisher decides when the Collage is ready to go public.

Decided by the publisher on 2026-11-28 and 2026-11-30, and built in everytrickinthebook 1.32.0:

- **The house arrangement.** Without a seed in the address the tiles are in the order of a house seed, `COLLAGE` in
  `everytrick/build.mjs`, not in reading order, so the first view already looks like a collage, with or without
  JavaScript. To choose another, rearrange on a preview until an arrangement is right and copy its seed.
- **Seeds.** Every tile's place comes from a hash of the seed and the tile's address, so the same seed gives the same
  order, and a new tile slots in without reshuffling the rest. "Rearrange" puts a new seed in the address
  (`?seed=k3x9q2`) with a step in the history; Back, Forward and reloading keep it. An arrangement stays the same only
  while the working copy's tiles do. The build orders the tiles with the browser's own function, loaded from
  `everytrick/assets/collage.js`, so the two always agree.
- **Filters are pages.** A static host ignores what follows `?`, so a filter held there would silently show
  everything without JavaScript. The build writes a page for each section, each kind of material and each pair that
  has tiles: `collage/podcasts/`, `collage/audio/`, `collage/podcasts/audio/`. The filters are plain links; with
  JavaScript they carry the seed. They load their page rather than filtering in place: changing the address to a
  folder at another depth without loading it would break every relative link on the page.
- **Sections** are the build's: the page whose cards lead to a page (Podcasts, Events, Experimental index), with the
  section's own page in it and each item in the sections of the pages it is on. Conversations will be one once it has
  its conversations, each reached by a card. Themed routes, like the first prototype's Rock or Glass Chapel, wait for
  an editorial decision (E18 in `EDITORIAL.md`).
- **Pages lead to the page.** A page's tile opens the page itself; the Collage switch in the header of every page
  leads back to the view of the Collage the reader last had (filters and seed, kept for the visit in
  `sessionStorage`), and so does the browser's Back.
- **Items open in the peek view** (everytrickinthebook 1.33.0): an item's tile shows the item and its facts in the
  peek view, over the Collage (see "Plan: the peek view"); without JavaScript, or with Cmd/Ctrl-click, it leads to the
  item's page. The window's own step in the history closes it on Back, and the Collage keeps its arrangement.

Next, in this order (the publisher, 2026-11-30):

1. **Where a recording's transcript is**, on its item page and so in the peek view (everytrickinthebook 1.34.0; see
   "Plan: podcast player and transcript"). A podcast is one recording item; its transcript stays on its page.
2. **Audio tiles that play** (everytrickinthebook 1.35.0). An audio tile shows the picture of its page and, with
   JavaScript, a play button beside its link (a button cannot sit inside a link), in its lower corner, with the length,
   or the time so far and the length while it is the one playing. A "Now playing" bar at the foot of the window holds
   the recording while it plays or is paused: play or pause, its title (a link to its item page), the time, and × to
   stop; it is also where the recording waits when its tile is not among the next filter's tiles. One recording plays
   at a time, and it pauses when any other player on the page starts (in the peek view, for one). It plays on through
   Rearrange and the peek view. Choosing a filter loads another page: the recording and its place are kept for the
   visit (sessionStorage), and the next Collage page carries on from the same moment where the browser lets a page
   start sound by itself (Chrome usually does, Safari and Firefox often not), and otherwise waits in the bar for one
   press. Coming back to the Collage later in the visit, it waits in the bar. Without JavaScript the tile is its link,
   as before. The file and the length are `file` and `duration` in media.json (contract 0.15).
3. **Video tiles with a still** (everytrickinthebook 1.36.0). Watching needs room, so a film does not play in its
   tile: the peek view is where it plays. A video tile has a still of its film, and on it a play mark and its length;
   a click opens the film in the peek view and starts it (the reader has just clicked, so the players are allowed to;
   `data-peek-play`). The stills are fetched once, not by the build: `npm run fetch-stills` takes the preview picture
   Vimeo and YouTube give, and for archive.org a frame of the film itself a tenth of the way in (archive.org's own
   thumbnails are too small), into `media/stills/`, kept in the repository like any other media, so that neither the
   build nor readers' browsers ask those sites for them. The build makes their 800 px copies and matches them to the
   films by address. The Items show the same stills, and the lengths. A film on another site that gives no picture
   (the BBC's) has none; a video file in the repository keeps its poster. To choose another frame of an archive.org
   film, run the script with `--at=<seconds>` and the film's name; a Vimeo film's picture is chosen on Vimeo. No moving
   previews. Two stills are copies of pictures from films the book does not own (E20 in `EDITORIAL.md`).
4. **Quotations as tiles**, once the pull quotes are agreed ("Plan: pull quotes and the margin's lanes", on the branch
   `margin-quotes`; proposed, not yet decided): each marked quotation is a tile set in large type with its speaker and
   page, and opens its paragraph in the peek view with the words marked, as the Bibliography's "Cited in" does
   (`data-peek="passage"`); without JavaScript it leads to the paragraph. The quotations are the Collage's excerpts:
   editors choose them by marking them in the text.

After that, the rest of the curation of tiles.

## Plan: stable links, versions and print companions

Agreed with the publisher on 2026-11-19. The static twin does not implement all of this yet; it is the plan the build must follow.

- **Views.** Every page is offered as plain links that work without JavaScript: the rendered page, a Markdown view of its converted Pandoc Markdown, and later site-level Collage and List views. The header's switch holds them as a pill of icons with their names, Page and Markdown now, made for a third segment, Collage (the publisher, 2026-11-23; see "Header" above); the List view is the Media Index, which the menu's back matter entry leads to. Media appear in the Markdown view as standard image syntax and `:::` blocks containing ordinary links.
- **Versioned text links.** Each public release lives at a frozen address, for example `/v1/essays/aya_nassar/#p12`. Paragraphs are numbered cleanly in every release. Links that people copy or share always carry the version; plain addresses such as `/essays/aya_nassar/` mean "latest". A page in an older version shows a short notice linking to the same passage in the newest version, matched by its text. Only releases are public: corrections collect on GitHub until the next release. Paragraphs are numbered per chapter, the same unit as the chapter DOIs.
- **Exact quotes.** Links can add a text fragment (`#p12:~:text=…`) so the browser highlights the quoted words. The stylesheet styles `:target` and `::target-text`.
- **Media addresses are unversioned.** Every image, audio and video item gets its own page at a permanent, word-based address, such as `/see/plumbline`, `/listen/boulder` or `/watch/<name>`. Audio and video addresses may carry a start time (`#t=12:40`). If a file is replaced, the address stays and the item page notes the change.
- **Print.** Printed captions carry the item's address, and a QR code generated from the same address is always printed with it, because a printed link cannot be clicked. The colophon states which online version a printed edition corresponds to.
- **Shared media.** Images, tiles and audio are stored once and shared by all versions, so each release adds only its pages.
- **Two version numbers.** The book has `v1.0`, `v1.1`, `v2.0` and so on, following the text. everytrickinthebook, the toolkit, has its own numbers (`1.0.0`), following design and behaviour, and `everytrick/CHANGELOG.md` lists them with what changed. Each book release records the toolkit version that built it. All published versions are rebuilt with the current toolkit, so their text and paragraph numbers never change. Paragraph numbering is defined by the content in `everytrick/CONTRACT.md`, never by the template. Archived snapshots keep the exact design of their day.
- **DOIs and archiving.** Book and chapter DOIs are registered through Thoth and point to the latest version. Each release is tagged in Git and archived as a fixed snapshot: the site package, a web archive file, the whole-book Markdown and the media masters, deposited with Zenodo and through Thoth, plus Wayback Machine captures of every page.

## Plan: additions from reviewing Entreluma

Agreed with the publisher on 2026-11-19 after reviewing Entreluma, a static successor to Juncture by its original developer. We borrow ideas only: its repositories have no licence, so none of its code is copied.

- **Links that drive the media.** A link in the text can zoom an image to a detail or move audio and video to a moment. These are real links to the media item pages, using the standard media-fragment addresses `#xywh=x,y,w,h` (an image region) and `#t=12:40` (a time), for example `/see/plumbline#xywh=1200,800,600,400` and `/listen/boulder#t=12:40`. With JavaScript they act in place on the current page; without it, in print (as QR codes) and in archives they open the item page at that region or moment. Transcript timecodes use the same mechanism.
- **Retiring old addresses.** At the switch the site gets a "page not found" page that looks the requested address up in a redirect map and forwards the reader, so old Juncture links and any later renamed page still reach the right place.
- **Search.** Full-text search across the book with Pagefind, which builds its index at build time and needs no server. Built as agreed in "Plan: search".
- **Checks before publishing.** The build reports problems in plain language for authors and editors: missing alt text, unmatched citations, broken links, oversized images and a size limit for image tiles. During the parallel run these are warnings; from release 1.0, errors that stop a release.

## Plan: media data decisions

Agreed with the publisher on 2026-11-19. These fix the data; players and viewers are chosen later, in the design phase, and stay swappable because they read only these files. The audio player is settled in "Plan: podcast player and transcript".

- **Timings in WebVTT.** Transcript and word timings for audio and video live in standard WebVTT files next to each media file, never in the Markdown. Paragraph timecodes in the transcripts stay as they are. Word-level timings, when wanted, come from a one-off forced alignment of the existing, edited transcript against the audio. The same files serve as captions and as searchable text in archives.
- **`/read/<name>` for documents.** PDFs and other documents get item pages at `/read/<name>`, alongside `/see`, `/listen` and `/watch`. Page links use `#page=3`. At build time each document's pages are also rendered as images, so pages can be zoomed and linked like any image, with a download of the original file. The viewer and the text are settled in "Plan: documents and zines".
- **IIIF manifests for all images.** The build writes a IIIF Presentation 3 manifest for every image, image set and document, next to the static tiles. Any IIIF viewer (OpenSeadragon, Clover, Mirador, storytelling viewers), Tapestry and other projects can then show the book's images without changes.

## Plan: podcast player and transcript

Agreed with the publisher on 2026-11-21, after a reviewer's notes on the first proposal. Aya Nassar's episode
(`essays/aya_nassar.md`) is the test page for editorial accuracy as well as for playback. Players for video and
documents are planned separately; this plan settles audio. Status: steps 1 to 3 are built; on 2026-11-22 the publisher
made paragraph timing the standard for every podcast page, with the alignment report saying which cues need a person
to listen.

- **The player stays in the page**, under "Podcast", built on the browser's `<audio>`, so that it plays without
  JavaScript. `filters/embeds.lua` writes it with the recording's length, which the build reads from the MP3 itself
  (`everytrick/audio.mjs`); `assets/player.js` adds the controls: play, time and length, position, back and forward
  15 seconds, speed, and "Follow text" where the transcript has cues. On a narrow player (a phone; the publisher,
  2026-11-22) the controls are one line, play, time, position, "More" (⋯) and, when docked, ×; back, forward, speed
  and Follow text wait in a small panel that "More" opens, which also says what is playing. They are the same
  buttons in both layouts, so nothing moves when the player docks.
- **Docked bar.** While a recording plays, or is paused part-way, and its player is out of view, the player sits as a
  bar at the foot of the window, with the title and the speaker and paragraph being heard ("Aya Nassar · para. 17").
  Docking is a class on the player: the `<audio>` element and the buttons never move in the page, so playback
  continues and keyboard focus stays on the button that had it; the player keeps its space, so the page does not
  jump. The bar's × stops playback and puts the player back. Phones get lock-screen controls (Media Session).
- **Follow text** is off until the reader turns it on. Then the page scrolls to each new cue (it jumps instead when
  the reader asks for less motion). Any scrolling of the reader's own (wheel, touch, keys, the scroll bar, a link
  within the page) turns it off until they press it again; the page's own scrolling never does. No global keyboard
  shortcuts, and the cue being heard is not announced to screen readers.
- **Cues: paragraph by paragraph.** Each recording may have a cue file beside it,
  `media/audio/<recording>.paragraphs.vtt` (WebVTT), with one cue per transcript paragraph. Cues hold the paragraph's
  words, not its number, because numbers change from release to release while media files are shared by every
  version; the build finds each cue's paragraph by its words, which also tells it which recording a paragraph belongs
  to (the addendum needs no markup). The page marks each timed paragraph (`data-cue-for`, `data-cue-start`,
  `data-cue-end` on its `div.para`) rather than loading a separate track: simpler, and the player reads it directly.
  The paragraph being heard is marked on the transcript's rule in the accent colour, and a ▸ on the rule plays from it.
  Until a recording has cues, its written timecodes (`[00:05:35]`) are its cues and show as links that play from
  that moment. Once it has cues, the timecode lines are left out of the page, because every paragraph has its own ▸
  (the publisher, 2026-11-22). They stay in the Markdown and in the Markdown view, as the editors' record, and
  `scripts/align.mjs` checks its timings against them when it first times a recording.
- **Making the cues** (`everytrick/scripts/align.mjs`, run once on the editor's computer, not in the build):
  whisper.cpp transcribes the recording offline with a time for every word, and those words are matched against the
  edited transcript. Speaker labels, bracketed directions, timecodes and unnumbered lines are not matched. Words heard
  between two paragraphs that the text changed or does not have (one speaker's edited ending, the next one's
  lead-in) are split at the longest pause among them, and the paragraph starts after it. The script writes the cue
  file (never over one that exists, which is the editor's) and a report: first what needs attention (untimed
  paragraphs, a start moved more than 5 seconds by words the text does not have, more than 5.5 seconds of such talk
  kept with the paragraph before, paragraphs heard less than 60% as
  written, cues too fast or too slow for speech, 10 seconds or more of talk inside a cue that the text leaves out,
  talk before the first or after the last paragraph, written timecodes more than 3 seconds off), then when each
  paragraph starts, the written timecodes checked, and the places where text and recording differ, grouped as words
  that look or sound alike, heard but not in the text, in the text but not heard, and rephrased. `--json <file>` writes
  the same findings for scripts.
- **Correcting a cue:** change its start time in the `.vtt` file. **Leaving a passage untimed:** delete its cue and
  write `NOTE untimed: <its first words>` in its place. An untimed paragraph has no ▸, and nothing is marked while it
  plays. When the text changes, the build warns about cues that no longer match a paragraph.
- **Captions** come from the same word times in a second file, `<recording>.captions.vtt`, cut at sentence and clause
  breaks, naming the speaker on every cue and keeping sound directions. The build checks them for readability: at most
  two lines of about 42 characters, 1–7 seconds a cue, at most about 20 characters a second. For an audio-only podcast
  the transcript meets the accessibility requirement (WCAG 1.2.1); captions serve archives, podcast apps and video.
- **Test protocol on Aya Nassar's page:** the first and last passage of each recording (para. 6 and 75; para. 76 and
  79 for the addendum, which must play from its own file); a speaker's turn over several paragraphs (paras. 8–14,
  and 61–69 across `[00:31:44]`); the organ direction beside the first timecode (para. 16, its direction inside
  para. 28, and the unnumbered "[organ continues…]" line, which stays untimed); the seven written timecodes within
  about 2 seconds; and the docked bar (playback continues as it docks, focus stays put, scrolling turns Follow off
  until asked, on a phone and with the keyboard alone).
- **Order of work:** 1. player and docked bar, with the written timecodes as cues; 2. the alignment script, and Aya
  Nassar's cue file once it has been checked by ear against the protocol; 3. cue files for every podcast page, with
  the build's warnings; 4. captions with the readability check; 5. if editing `.vtt` files by hand proves awkward, a
  timing mode on the preview (`?timing`) to set a paragraph's start while listening. Where the audio is hosted is
  unchanged and still to be decided.
- **Where the transcript is** (the publisher, 2026-11-30; everytrickinthebook 1.34.0): a recording's item page, and its
  facts in the peek view, say where its transcript is: "Transcript: paras 6–75, on the same page", the numbers a link
  to the first paragraph on the page, where the player, Follow text and the timecodes work. The transcript stays
  written once, on its page; the paragraphs are the ones its cue file times to it (`audio[].paragraphs` in page.json,
  `transcript` in media.json, contract 0.14). A recording without a cue file has no such row.

## Plan: margin notes

Agreed with the publisher on 2026-11-19. Text notes and media in the margin are built (`everytrick/filters/margins.lua`, `everytrick/assets/margins.js`): a margin note may hold pictures, animated GIFs, video and audio players, and one that holds only media has no note number (example: the cover beside para. 1 of the home page). Media in the margin are media items with their own numbers, like any other (everytrickinthebook 1.11.0). The print and EPUB forms are not built yet.

- **What:** short notes, links and small media thumbnails in a right-hand margin column. Paragraph numbers keep the left margin.
- **Where they live in the source:** directly after the paragraph they belong to (`::: {.margin}` … `:::`), or attached to a word (`[given by Germany in 1962]{.margin}`). They are never stored by paragraph number, so they move with their paragraph from version to version. While Juncture still renders the site, write them as `<aside class="margin" markdown="1">…</aside>`, which the build converts.
- **Layout on wide screens:** notes float in the margin starting level with their paragraph. When the margin is crowded, later notes are pushed down, so the text column never gets gaps. A marker in the text and the same mark on the note highlight together on hover and focus. Notes show in full (the publisher's preset, 2026-11-20). Setting `--margin-note-lines` in `everytrick/assets/site.css` above 0 makes long notes show that many lines, then "more".
- **Phones, no JavaScript and screen readers:** a note stays in reading order directly after its paragraph, as a labelled aside.
- **Print and EPUB:** decided per note: an endnote, a small figure with address and QR code, or web-only.
- **Numbering:** text notes are numbered per chapter (`n1`, `n2`), matching the endnote numbers they get in print; media in the margin are media items like any other, with their own numbers and item addresses (see "Plan: media register, item pages and the Media Index"; the publisher, 2026-11-22, replacing `Fig. 2.3` numbers); plain links are not numbered; paragraph numbers ignore the margin. Details in `everytrick/CONTRACT.md`.

## Plan: image display and the zoom viewer

Agreed with the publisher on 2026-11-22. It settles how pictures sit in the page and how they are viewed; the data
stays as "Plan: media data decisions" fixes it. Built in everytrickinthebook 1.10.0 (22 November 2026), except the
`.compare` class, which is for later.

- **In the page a picture is a plain image**: an `<img>` with `srcset` in 800, 1200, 1600 and 2400 px (JPEG at about
  quality 82, as "Images online" in the house style says) and a `sizes` value that matches the width it is shown at.
  It works without JavaScript, prints and archives. IIIF tiles and OpenSeadragon are only for the zoom viewer.
- **Widths.** `.left` and `.right`: half the text column, as before (`width=` still sets another share). No class:
  the text column. `.wide`: 64rem, the width of the page's opening and its footer (less their side margins, so the
  picture lines up with the title in the bar and the logo in the footer). `.full`: the whole window, used
  sparingly. Captions of wide and full pictures keep the text column's width. A margin note beside a wide or full
  picture moves below it. On phones every picture is as wide as the text column. In the legacy `.ve-media` lines,
  `wide` and `full` are written like `left` and `right`.
- **Nothing covers the picture.** "⤢ Zoom" sits at the right end of the caption line (in a gallery whose pictures are
  too narrow for a caption and the button side by side, it has the line below each picture to itself). Clicking the
  picture also opens the viewer (with a zoom cursor); the button is the figure's only keyboard stop. Without JavaScript
  the picture links to its largest image, and to its item page once item pages exist (it does since
  everytrickinthebook 1.11.0; on the item page itself it links to the largest image).
- **Tall pictures** are never taller than about 80% of the window. The build writes each picture's proportions into
  the page, so the stylesheet sizes the picture and its caption without JavaScript.
- **Galleries** are justified rows: every picture keeps its proportions, its share of the row follows its shape, and
  nothing is cropped. A gallery of two pictures is two pictures side by side.
- **Animations** get a pause button, which swaps the animation for its first frame (the still the build already
  makes). Readers who ask for less motion see the still, as before. Animations do not zoom.
- **The viewer** is a full-window dialog on a dark ground, its controls in the shape of the podcast player's.
  - Top bar: the picture's place in the sequence ("3 / 12"), its caption and credit on one line (tap to read all), and
    Close. Bottom bar: zoom out, zoom in, fit; full screen; previous and next.
  - All zoomable pictures of a page are one sequence in page order (OpenSeadragon's sequence mode); a gallery is a run
    within it.
  - Keyboard: ← and → for previous and next, + and − to zoom, Escape to close. Focus goes back to the picture's Zoom
    button.
  - Phones: when the whole picture is in view, a sideways swipe goes to the next or previous picture; when zoomed in,
    it moves the picture (the publisher, 2026-11-22). The ‹ › buttons always work.
  - The picture already loaded in the page shows at once, and the tiles sharpen it as they arrive. For readers who
    ask for less motion, zooming jumps instead of gliding.
  - Not used: OpenSeadragon's reference strip and collection mode. Later, a `.compare` class may show two pictures side
    by side in one viewer, zooming together (OpenSeadragon's multi-image).

## Plan: documents and zines

Agreed with the publisher on 2026-11-22 (option A of three: page images with the text beside them, rather than
PDF.js or the browser's own PDF reader). It builds the `/read/<name>` item pages of "Plan: media data decisions".
Built in everytrickinthebook 1.13.0 (23 November 2026); how editors use it is in "Documents and zines" above. Settled
while building, where the plan was silent: spreads are shown where the viewer is at least 600 px wide and wider than it
is tall (a phone, or a tablet held upright, shows one page at a time); the viewer on a document's own page sits in the
page, as wide as the page's opening, where the mouse wheel and a vertical swipe scroll the page until the pages are zoomed
in; the address follows the pages as the reader turns them (`#page=6`); Home and End go to the first and last pages; on
an essay page the cover is at most 20rem wide; the walk booklet's caption loses its closing "Open the booklet (PDF)" link,
which the download replaces. Changed by the publisher on 2026-11-23: the two pages of a spread meet without a gap, and a
soft shadow on each page towards the spine, with a one-pixel hairline at the spine, shows that they are two (an
OpenSeadragon overlay in the viewport's coordinates, `div.viewer__spine`, so that it zooms and moves with the pages and
stays in full screen; a single page and the cover alone have none; its look is in `everytrick/assets/site.css`); and
the text of a document is searched (below).

- **Pages in the zoom viewer.** A document's pages are page images with zoom tiles, shown in the image viewer as
  two-page spreads on wide screens (the cover alone, then 2–3, 4–5 …) and one page at a time on phones, with a thin bar:
  ‹ 4–5 / 21 ›, Zoom, Full screen, Text, Download. Keyboard and swipe work as for pictures.
- **The text** of a document is plain HTML on its `/read/` page, below the viewer, one section per page headed
  "Page 3" (anchor `#page-3`; links that open the viewer at a page use `#page=3`), so that it can be searched, read
  aloud, translated and copied. Search (the publisher, 2026-11-23): only the pages' text of a document's `/read/` page,
  not its facts or buttons, is in the latest text's search index, each page labelled "page 3" where an essay's
  paragraphs are "para. 12", and a result leads to `#page-3` (see "Plan: search"). The zines have no text to find. In the viewer, Text swaps the pages on screen for their text. A PDF made on a computer
  gives clean text; a scan or a flattened zine does not (archive.org's text recognition of the zine index is
  unusable), so it shows its caption, and later a description written by an editor.
- **On an essay page** a document is a figure: its cover with the caption, and on the caption line Open (the viewer,
  in place), Text (its text on the `/read/` page) and the download with its size.
- **Without JavaScript** the `/read/` page shows the pages as plain images in a row you can scroll, then the text.
- **The walk booklet** (`media/events/walking_sitting_sketching.pdf`, 21 A5 pages) is rendered at build time with
  poppler (`pdftoppm`, `pdftotext`; GitHub Actions installs it). The original PDF is the download.
- **The two zines on archive.org** (the Experimental Zine Index and House of Hope) are copied in once: a script fetches
  each item's page images and stores them as JPEGs in `media/zines/<archive.org identifier>/`, and the build makes our
  own tiles from them. archive.org stays the source and the archived copy, and the download links to it. To correct a
  zine, correct it on archive.org and run the script again. Readers never wait on archive.org's image service, which
  failed for the zine index when tested on 2026-11-22.

## Plan: media register, item pages and the Media Index

Agreed with the publisher on 2026-11-22. Every media item has one permanent number, kept in a register, and every
number a reader sees is made from it. It replaces chapter-based figure numbers (`Fig. 2.3`) on the web; print keeps
them, worked out for the printed route. Built in everytrickinthebook 1.11.0 (23 November 2026), except print, which
waits for the print edition; how editors use it is in "The media register" above.

- **The register** is one table in the repository with a line per item: its number, its kind (`see`, `listen`,
  `watch` or `read`, the words of its address), its name, its file or address, the version it entered with, its
  credit, its rights and how to cite its source, and its former names and files. Nothing else is stored: captions,
  sizes and where an item appears are read from the pages at every build. A title is stored only for an item whose
  pages give it none.
- **Numbers** are given when a version is frozen, to the items of that version that have none, in its reading order.
  A number never changes and is never reused, also when its item is withdrawn. Version 0.1's 70 items are numbered
  1–70 in its reading order. An item not yet in a frozen version shows "new" where its number will be. The register
  is not versioned: text is versioned, media items are objects with permanent addresses.
- **One item, one number.** The same file or address on another page is the same item and shows the same number.
  A replaced file is added to its item's line, so older versions still find it.
- **Names** are the readable part of an item's address (`/see/boulder-font`), drafted from the captions and edited by
  the publisher. A name can change: the old one is kept as a former name and keeps forwarding.
- **Short addresses.** `/37/` forwards to item 37's page. It is the address printed with an item, short enough to type
  from paper (the publisher, 2026-11-22).
- **What readers see.** Every caption starts with the item's number, a small pill that links to its item page. In the
  viewer the number stands before the caption, and "3 / 12" is only the picture's place in the sequence. Authors link
  to an item by its name (`[the boulder from Bethlehem](/see/boulder-font)`), never by its number, so no typed number
  can go stale. An item can be cited like a paragraph, against the book: "(Puwar 2026: item 37)" (the publisher,
  2026-11-23, replacing "(Hahn 2026: item 37)"; see "Plan: copying citations").
- **Item pages** at `/see/<name>/`, `/listen/<name>/`, `/watch/<name>/` and `/read/<name>/` show the item (the
  zoomable picture, the player or the document), its number, its caption or captions, its credit, its rights and its
  source, every place it appears, the version it entered with, where it is stored and where it is served from.
- **Credit** is the item's own field in the register (the publisher, 2026-11-22), shown after its caption wherever it
  appears and on its item page.
- **Rights** (the publisher, 2026-11-23) are a standard address in the register's `rights`: a statement of
  rightsstatements.org or a Creative Commons licence. The item page shows its label linked to the address ("In
  Copyright", "CC BY 4.0"), followed by `rights_note`, a few words or a link, when there is one; `media.json` carries
  both. Rights are filled in only where they are clear: In Copyright for item 1 (Historic England Archive, whose terms
  of use are its note), for House of Hope (item 42: its archive.org page allows no reproduction without the artist's
  written permission) and for the YouTube, Vimeo and BBC videos. Every other item is left empty, never "Copyright Not
  Evaluated". Permission letters and contact details never go in the repository.
- **How to cite the source** (the publisher, 2026-11-23): `cite_as` in the register says how to cite the item's own
  source in the house style, with its maker, title, date and holder
  (`Clarke Fitzgerald, ‘The Plumb Line and the City’ (1971), Coventry Cathedral`), and the item page shows it as
  "Source". It was filled in only where a caption already named maker and date (items 7, 10, 24 and 64). Each item's
  citation ends with it (everytrickinthebook 1.17.0; see "Plan: copying citations").
- **Public pages never show a missing field** (the publisher, 2026-11-23). Credit, rights and source appear on item
  pages, in the Media Index and in captions only when they are filled in, and nothing public says "not evaluated",
  "none", "unknown" or "missing". Only the editing view marks what is missing, in its checks beside each item.
- **The Media Index** (`/media-index/`; since everytrickinthebook 1.16.0 the second part of References and media,
  `/about/bibliography-and-items/#media`, see "Plan: back matter") is a page of the book that lists every item by number, with a thumbnail, its
  title, kind and address, where it appears (links to the item in its page), the version it entered with, where it
  is stored and where it is served from, and its credit and rights when it has them. It can be filtered by kind and by
  where items are served from; without JavaScript it is a plain list. It is the "List" view of "Plan: stable links",
  and the menu's "about" leads to it (see "Plan: back matter").
- **Search** finds the items of the Media Index (the publisher, 2026-11-23): each entry's title and address are in
  the latest text's search index, and a result leads to the entry (`/about/bibliography-and-items/#item-37`), labelled "item 37" where
  a page shows "para. 12" (see "Plan: search"). Its other facts (where it appears, its version, where it is stored
  and served from) are left out, and so are the item pages, whose words the Media Index holds (except the text of a
  document's pages, see "Plan: documents and zines"), the short and former addresses and the editing view. The Media
  Index and the item pages are shared by every version, so a frozen version's search does not have them (its References
  and media shows the Media Index, but leaves it out of its index).
- **The editing view** (`/media-index/edit/`) is built on previews only, never on the public site. It is the same list
  with fields for the name, the credit, the rights (a choice of the common rightsstatements.org statements and Creative
  Commons licences, plus any other address typed in) and their note, how to cite the source, the caption and alt text
  of each appearance, and a comment, and checks beside each item: no alt text, alt text that repeats the caption, no
  credit, no rights, no source to cite, used on no page. Edits stay in the browser; "Hand over changes" gives a change
  sheet that lists only what changed, which someone applies on a branch. Later, perhaps: saving straight to GitHub,
  and lasting comments through a private Hypothesis group. The repository is public, so permission letters and
  contact details stay out of it.
- **Print** (one route, fixed): figures are numbered `Fig. 6.4` when the route is exported (the chapter's place in that
  route, then the item's place in the chapter), never stored. Links to items in the text become "(Fig. 6.4)", the
  item's short address and a QR code are printed with it, and the list of illustrations gives both numbers. Not built
  until the print edition.
- **First published and last changed** (a reviewer's suggestion, accepted by the publisher, 2026-11-23; built in
  everytrickinthebook 1.14.0): item pages say when the item was first published and, for an item whose file is the
  book's, when that file last changed, both from the Git history, in the house style ("27 August 2025"); an item served
  from elsewhere (YouTube, Vimeo, the BBC, archive.org) shows only the first. `media.json` has both (contract 0.6).
  Without the whole history the rows are left out and the build warns.
- **Long descriptions** (a reviewer's suggestion, accepted by the publisher, 2026-11-23; built in
  everytrickinthebook 1.14.0): a picture that carries an argument (an artist's map, an archive photograph) may have
  a longer description, written by an author or an editor and credited to them, as `::: {.description by="Name"}` …
  `:::` directly after the picture. The page shows it as a quiet "Description" disclosure under the caption, linked to
  the picture for screen readers (`aria-details`); the item page shows it in full under the picture. It is never
  numbered (the paragraph rule of contract 0.6). It is optional: never shown or flagged as missing anywhere, not even in
  the editing view's checks; the editing view has an optional field for it, and for its writer, at each appearance.
  None is written yet.
- **Checks.** The build stops when a registered item's file or address has changed or gone, when an item of a frozen
  version has no number, and when an item's rights are not a statement or licence address (or say Copyright Not
  Evaluated or Copyright Undetermined). **Freezing** gains a step: number the version's new items and commit the
  register with the version's entry in `versions.json`.

## Plan: the References page

Agreed with the publisher on 2026-11-22. The bibliography already works as a register for works: each is entered once,
with a permanent key. Built in everytrickinthebook 1.12.0 (23 November 2026), with copying each reference and
downloading the bibliography (the publisher, 2026-11-23), except the Zotero library, which is for later; how it works
is in "References and citations" above.

- **One page for the whole book**, `/references/` (since everytrickinthebook 1.16.0 the first part of References and
  media, `/about/bibliography-and-items/`, see "Plan: back matter"), lists every work in the bibliography once, formatted
  in the house style, each with an anchor made from its key (`#hall2001`). Under each work: every passage that cites it
  (page and paragraph) and every page whose reference list includes it. The menu's "about" leads to it.
- **Citations** link to the work in their page's own reference list when the page lists it, and otherwise to its entry
  on the References page, no longer to the first page in reading order that lists it. The popups stay.
- **Year letters** (Stengers 2005a and 2005b) are fixed for the whole book, also once reference lists are generated
  page by page.
- **Search** finds the works of the References page (the publisher, 2026-11-23): each edition's index has its own
  References page, and a work found there is listed by itself, labelled as the text cites it ("Stengers 2005a",
  from citeproc in the house style; its key if citeproc gives none), with a link to its entry
  (`/about/bibliography-and-items/#stengers2005a`; see "Plan: search"). The lists of the passages and pages under each work are left
  out, so that searching a page's title does not list every work it cites.
- **Copy a reference** (the publisher, 2026-11-23): beside each work a Copy button copies it in the citation style the
  reader has chosen in the settings, Mattering Press' house style (as the page shows it), APA (7th edition), Chicago
  (author-date), MLA (9th edition) or Harvard (Cite Them Right), and says what it copied ("Copied: APA"); see "Plan:
  copying citations". Until everytrickinthebook 1.17.0 it opened a menu of the styles, with BibTeX and RIS.
  The other styles are made at build time by Pandoc's citeproc with the styles of the official CSL repository, pinned
  to a commit. It works with the keyboard and on phones; without JavaScript there are no buttons. The buttons are
  interface, not reading text, and are kept out of the search index.
- **Downloads** (the publisher, 2026-11-23): the explainer at the top of the page links the whole bibliography as
  BibTeX, RIS and CSL-JSON, in each edition's `references/` folder, beside its References page. Its words: "All 71
  works in the book’s bibliography, in Mattering Press’ house style. Under each work are the passages that cite it,
  which lead to the citation in the text, and the pages whose reference lists include it. Copy any reference in
  another style with the Copy button beside it, or download them all as BibTeX, RIS or CSL-JSON." (the number is
  counted at every build; the page names the house style "Mattering Press’ house style" throughout).
- **In the menu** (the publisher, 2026-11-23): the header's menu ended with "media index" and "references" on every
  page; later that day the publisher replaced both with one entry, "about", whose list leads to References and media,
  where the References and the Media Index are one page (see "Plan: back matter").
- **Later, perhaps** (the publisher, 2026-11-22: "keep it for later"): references edited in a Zotero group library and
  handed over to `references/bibliography.json` on a branch.

## Plan: copying citations

Agreed with the publisher on 2026-11-23. It gathers what earlier plans
promised: a "Cite this" panel and "copy quote with citation" (notes of 19 November), exact quotes as text fragments
("Plan: stable links, versions and print companions"), citing a media item like a paragraph ("Plan: media register,
item pages and the Media Index") and the house style's `(Nassar 2026: para. 12)`. Built in everytrickinthebook 1.17.0
(23 November 2026); Nirmal Puwar's answers on the credits (24 November 2026) are built in everytrickinthebook 1.19.0.
The data are in `everytrick/CONTRACT.md` ("Front matter and credits", "Citing the book").

- **The ¶ stays as it is.** One click copies the link to the paragraph, with the version in it on a frozen version
  (see "Paragraph numbers"). Every new way of copying works like it: one click copies, and the status line says what
  was copied. Nothing is added to the left margin, which already holds the number, the ¶ and, in transcripts, the ▸.
- **Who wrote a page.** Each page names its authors in a block of credits at its top, `author:`, and its interviewers
  in `interviewer:`, so a podcast credits both the person interviewed and the interviewer (the publisher, 2026-11-23).
  Everyone who made a page is named in its citation (the publisher, 2026-11-23): the podcasts' producer in `producer:`
  and their transcription editor in `transcript-editor:`. Names are written "Family, Given". `convert.mjs` reads the
  block and leaves it out of the page's text. The names go into `page.json` (contract 0.9; the paragraph rule does not
  change) and later to Thoth. The book's own data (its author, publisher, year, licence) stay in `build.mjs`. The build
  warns about a page that has numbered paragraphs but no author. A page of a frozen version takes the credits of the
  same page in the latest text when its own text has none.
- **The guest first.** The house style's CSL follows MHRA 7.11, which lists a published interview under its
  interviewer ("Puwar 2026"). This book lists a podcast under the person interviewed, with the interviewer after the
  title, as the publisher agreed and the email to Nirmal Puwar shows: `everytrick/cite.mjs` formats the house style's
  reference without the other credits and puts them in after the title ("interviewed by N. Puwar, prod. by D. Whitley,
  transcript ed. by P. Phung"), so the house CSL is unchanged. The other styles get them as CSL's `interviewer`,
  `producer` and `contributor` and write them in their own way (APA leaves the producer and the transcript's editor
  out).
- **Nirmal Puwar's answers** (24 November 2026, with the publisher's decisions of the same day):
  - She is the book's **author**, not its editor: the book is cited "Puwar, N., *Hear Here: Spatial Practices*, …", a
    page "…, in N. Puwar, *Hear Here: Spatial Practices*, …" (CSL's `container-author`), and the footer's credit reads
    "by Nirmal Puwar" (it read "convened by"). `PUBLICATION.authors` in `everytrick/build.mjs` holds her name.
  - The podcasts' credits stand as drafted. The authors of a page are written in **alphabetical order** of family name
    ("(Burley and Puwar 2026)", "(Horspool and Perkins 2026)"); with four authors the house style writes "(Chambers et
    al. 2026)".
  - The **year** of a citation stays the year the version was published (2026). The day an event was held or a podcast
    recorded follows the page's title in the house style's reference: "‘Rocking It: Insider/Outsider Archives’, held on
    2 March 2024, in N. Puwar, …", "‘Hear Here Podcast: Aya Nassar’, recorded 5 April 2025, interviewed by N. Puwar,
    …". It is `held:` or `recorded:` in the page's front matter (YYYY-MM-DD).
  - **A credits list.** Everyone else who made an event (collaborators, readers, musicians, sketchers, organisers,
    speakers, assistance, the context of an installation) is named in a "Credits" list at the end of its page, by role,
    from `credits:` in its front matter (`  - Organising: …`). It is in the page's data and in search, not in
    citations. Who made a film or a photograph is the media item's credit, in the register (the Acorn films: "Film: Jon
    Randle, Mindriot Productions"; the walk booklet: "Copy editor: Mouli Banerjee"); the walk's and Acorn's
    photographers, whose pictures are not told apart yet, are in the page's list.
  - Absence/Presence: Ruth Lubrano Lavadera is credited as co-curator, not as an author. The festival of Rocking It is
    the POD outside(R) Zine Fest. Goldsmiths is "Goldsmiths, University of London". To come: the "Global Ecologies
    Panel Discussions" (which page is to be confirmed) and Nirmal Puwar's further films, each a media item with its
    credit.
- **Every copy is one block** (the publisher, 2026-11-23, after trying the first version): the quote, its in-text
  citation and the reference in one paragraph, with the address inside the reference, between `< >`, where MHRA puts
  it: no link on a line of its own, no gap. The address is the passage's for a quote (`#p55`), the page's for Cite and
  the item's short address for a media item (`/37/`).
- **The reader's citation settings** (the publisher, 2026-11-23): the settings ("Aa", beside text size and colours)
  have a citation style, Mattering Press (the preset), APA, Chicago, MLA or Harvard, and "Copy citations as",
  Formatted (the preset) or Plain text. Every copy on the site follows them: Copy quote, Copy citation, the media items, the
  citation popups and the References page's Copy buttons; How to cite this page and an item's "To cite" show the
  chosen style. Formatted puts formatted text (italics, links) on the clipboard beside the plain text, for a word
  processor; Plain text puts the plain text alone, for an app that would turn formatting into Markdown. The choice is
  kept in the reader's browser, as the text size is (`assets/settings.js`, `assets/copy.js`).
- **Copy quote.** Selecting words in numbered paragraphs shows one button, "Copy quote", at the foot of the window, on
  every screen. It never sits beside the selection, where the phone's own menu and Hypothesis's Annotate button appear,
  so it works on any page that loads Hypothesis, including latest-text or release pages if Hypothesis is later opened
  there, for teaching for example (the publisher, 2026-11-23). It leaves the right edge free for Hypothesis's sidebar
  and sits above the docked player. In the house style it copies:

  > ‘Cairo is a very dusty city’ (Nassar 2026: para. 55). Nassar, A., ‘Hear Here Podcast: Aya Nassar’, recorded 5
  > April 2025, interviewed by N. Puwar, prod. by D. Whitley, transcript ed. by P. Phung, in N. Puwar, *Hear Here: Spatial Practices*,
  > version 0.1 (Mattering Press, 2026) <https://hearhere.matteringpress.org/v0.1/essays/aya_nassar/#p55> [accessed 23
  > November 2026].

  Each style writes its own in-text citation ("(Nassar, 2026, para. 55)" in APA) and quotation marks (double ones in
  the American styles). A selection over several paragraphs gives "paras 55–56". The quote is the words selected,
  whole words, without paragraph numbers, ▸ or margin notes. "Copy citation", which copied the same without the words,
  was dropped (the publisher, 2026-11-23): the ¶ links to a paragraph, Copy quote cites words, Copy citation in the page's note cites the page (the publisher, 2026-11-24).
- **The link to the exact words.** In formatted text the in-text citation, "(Nassar 2026: para. 55)", is a link to the
  quoted words, the paragraph with a text fragment (`…/v0.1/essays/aya_nassar/#p55:~:text=Cairo%20is%20a%20very%20dusty%20city`),
  so the browser highlights them; browsers without text fragments land on the paragraph.
- **The page's note, at the top of its margin** (the publisher, 2026-11-24, replacing a Cite button and its panel in
  the page's opening, which put citing ahead of the content; the book also speaks to readers in design, art and the
  wider public). A few lines in small type, written as a colophon rather than as data, with no labels: who made the
  page ("Aya Nassar, in conversation with Nirmal Puwar"; names in their natural order), the day it was held or
  recorded ("Recorded 5 April 2025"), its producer and transcript editor, and "Last changed 24 November 2026" (the
  last commit that changed the page's file; on a frozen version "Version 0.1, released on 20 November 2026"), then
  "Copy citation · How to cite". On wide screens it heads the right-hand margin, level with the text's first line,
  and margin notes start below it; on narrow screens it stands above the text, closed by a thin rule. A DOI joins
  it as a plain link once Thoth registers one, and nothing shows until then.
- **Copy citation** copies the page's reference, the chapter, in the reader's style, in one click, as the ¶ does,
  and the status line says so briefly ("Citation copied, in APA"; the publisher, 2026-11-24). On the latest text it
  cites the newest release that has the page. The home page's note leaves out the author, whom its opening names. Without JavaScript the button is hidden and How to cite remains.
  The note's "How to cite" opens the How to cite section of About this book in the peek view, over the page
  (everytrickinthebook 1.27.0; see "Plan: the peek view").
- **How to cite this book** (the publisher, 2026-11-24, replacing How to cite this page at the end of every page and
  its link at the top): a fourth part of About this book, `about/how-to-cite/`, from `about/how-to-cite.md`, which the
  publisher writes. It explains the settings (citation style; Copy citations as Formatted or Plain text, and why one
  would choose either), and how to cite the book, a section, a quote, a media item and a reference, how to link to a
  paragraph, and how citations follow the versions. The build fills in its two empty divs: `::: cite-book`, the book's
  reference in the reader's style with Copy citation (on the latest text, the newest release), and
  `::: cite-downloads`, a button that opens the settings at the citation style and "For a reference manager: this
  book and all its sections, as BibTeX · RIS", two files in the page's folder (`hear-here-spatial-practices.bib`,
  `.ris`), each section as its Copy citation cites it, without a date accessed. BibTeX and RIS are not offered
  anywhere else, and not as a setting: Copy citation always copies a citation (the publisher, 2026-11-24). A version
  frozen before the page existed takes it from the latest text, as with the Colophon.
- **How to cite this page** stays at the end of every page in print only, for print and archives: the in-text
  citation and the reference in the reader's style.
- **About this book is one page** (the publisher, 2026-11-25): the overview and the pages Contributors &
  acknowledgements, Colophon and How to cite this book became sections of one page, `about/` from `about.md`:
  Contributors, Acknowledgements, How to cite, Making this book, Mattering Press, Licence and versions, and
  everytrickinthebook (the toolkit, the open data, the programs and fonts, the hosting), with a list of them at its top.
  It has no paragraph numbers. Bibliography and items stays a page of its own. The menu ends with two plain links,
  "about" and "bibliography", instead of an "about" entry that opened a list. The old addresses are not forwarded:
  the book is young and nobody had used them (the publisher). everytrickinthebook 1.24.0, contract 0.11.
- **The versions on the About page** (the publisher, 2026-11-25): Licence and versions lists the working copy and the
  frozen versions, newest first, each linked, the one being read marked; with more than six, the newest five, "…",
  the first, and a link to all versions (`versions/`). The section on the toolkit is called everytrickinthebook.
- **Contributors, on the About page** (the publisher, 2026-11-25): the author; "With contributions by" and "Podcasts",
  which the build fills in from the pages' credits (`::: contributors`), so that they follow the pages; the events'
  films, photography, music and sketches, by hand; and "Editing, design and development", in the publisher's words:
  "Julien McHardy art directed, designed and edited the book for Mattering Press, and developed its concept in
  conversation with Nirmal Puwar. Julien also developed the engine behind the digital version, everytrickinthebook.
  Simon Bowie developed the first online edition." Names only, no biographies.
- **Contents in the margin for the pages you consult** (the publisher, 2026-11-25): About this book and Bibliography
  and items are consulted rather than read, so each has a contents list where other pages have their note: in the
  right-hand margin on wide screens, staying in view as the page scrolls, with the section being read marked; above
  the text on narrow screens. The About page's list ends with its date. Bibliography and items lists Bibliography,
  with its initials A to Z (a letter without a work is shown dimmed), and Items with its filters (Kind, Served from),
  which on wide screens take the place of the filter buttons above the list; on narrow screens its switch and the
  buttons stand in for the list. Pages that are read, the chapters, podcasts and events, keep their note and get no contents list.
- **The latest text is the working copy** (the publisher, 2026-11-25): readers found "latest text" confusing. The
  unreleased text is labelled "Working copy, unreleased" wherever readers see it (the footer, the version line, the
  Colophon, the version notice's "Read the working copy", search, citations and the status line after copying), and
  How to cite this book explains it: changes between published versions are shown in a temporary working copy,
  whose paragraph numbers may still change; for stable links, cite a published version. The edition's `id` and
  `status` stay `latest`.
- **The References are the Bibliography, the Media Index the Items** (the publisher, 2026-11-25), everywhere a
  reader sees the names: the part of About this book is "Bibliography and items" (it was "References and media"), at
  `about/bibliography-and-items/`, with the switch "Bibliography | Items" (`#bibliography`, `#items`). An
  index is the alphabetical list of terms at the back of a book; this is the numbered list of every picture,
  recording, video and document, with its credit and rights, as a list of figures is. The former address,
  `about/bibliography-and-items/`, forwards to the new one (as `references/` and `media-index/` do). A chapter's own
  "References" list keeps its heading. Older entries of this file keep the names they were agreed under.
- **Every Copy button of a citation reads "Copy citation"** (the publisher, 2026-11-24): on item pages, in the
  citation popups and beside each work on the References page. Copy quote and the zoom viewer's Cite keep theirs.
- **The podcasts' own lists** of "Recording date" and "Interviewees" were taken out of their pages (the publisher,
  2026-11-24): the page's note says the same from the page's credits. Their "Podcast duration" lines followed (the
  publisher, 2026-11-24): the length is `duration:` in the front matter, and the note shows it after the day it was
  recorded ("Recorded 22 March 2025 · 37 min 57 sec").
- **From the latest text.** A citation always names a version. A quote copied on the latest text is cited in the
  newest release wherever its paragraphs are unchanged there (the build matches paragraphs by their words, as for the
  version notice), with that release's paragraph numbers and address. A passage that is new or changed since is cited
  as "latest text, unreleased", and the status line says that its number may still change (the publisher,
  2026-11-23). The ¶ link is unchanged.
- **Media items** are cited against the book, since their numbers belong to the book (the publisher, 2026-11-23), in
  one block that says "Item 37 … in" the book (the publisher, 2026-11-23): "Item 37, ‘The baptismal font in Coventry
  Cathedral’, in N. Puwar, *Hear Here: Spatial Practices*, version 0.1 (Mattering Press, 2026)
  <https://hearhere.matteringpress.org/37/> [accessed …]." The item's credit follows its title, and when the
  register's `cite_as` is filled in, "Source: …" ends the block. Each item page shows it under "To cite", with its
  in-text citation, "(Puwar 2026: item 37)", below it and a Copy button; "Cite" in the zoom viewer's top bar copies
  it. The number pill in a caption stays a link to the item page. Later, perhaps: a recording cited at a moment
  (`#t=12:40`).
- **Works in the bibliography.** The Bibliography's copy icon beside each work (a quiet icon, not a labelled button,
  since 2026-11-25: the publisher found a "Copy citation" button on every line cluttered; it is faint until pointed
  at or focused, always visible on touch screens, and the list's opening explains it once) copies it in the reader's style, in
  one click; its Copy menu, which offered every style and the BibTeX and RIS entries, is gone (the publisher,
  2026-11-23). BibTeX and RIS: the downloads of the whole bibliography at the top of the page. Each citation popup in
  the text has the same Copy button, reading the same texts (`references/formatted.json`).
- **Made at build time.** References and in-text citations are written by citeproc, the house style with the house
  CSL and the others with the official styles the References page uses, so they match the reference lists; the
  browser adds only the date accessed.
  The same data give every page Google Scholar `citation_*` tags and a JSON-LD block.
- **Built** in everytrickinthebook 1.17.0: the credits, the page data, the settings, Copy quote, Cite, How to cite this
  page, the media items and the citation popups' Copy button (`everytrick/cite.mjs`, `everytrick/assets/cite.js`,
  `everytrick/assets/copy.js`). The credits in the pages are the draft sent to Nirmal Puwar; correct them in each
  page's block once she answers.
- **Not built:** citing a recording at a moment (`#t=12:40`). Keyboard users reach a citation popup's Copy button only
  on the References page, since the popup shows on focus without taking it.

## Plan: search

Agreed with the publisher on 2026-11-22 and built in everytrickinthebook 1.9.0, with Pagefind 1.6.0 (a pinned
dependency of `everytrick/`; MIT licence).

- **A search page, not a pop-up.** Every page has a magnifier in its header that leads to `search/`. A search has an
  address (`search/?q=dust`) that can be shared and works with the back button, and Pagefind loads only on that page.
  A pop-up over the current page could be added later on top of the page.
- **Closing search.** A × at the top right of the search page leads back to the page search was opened from, at the
  place the reader last stopped scrolling below its header (`everytrick/assets/place.js`, on every page, keeps it
  for the tab in `sessionStorage`), because the browser's Back button is not evident to every reader and the
  magnifier makes readers scroll to the top. It works after following a result and coming back too; Escape does the
  same when the field is empty. Without JavaScript the × leads to the home page. Asked for by the publisher on
  2026-11-22.
- **Results lead to paragraphs.** Our own small script (`everytrick/assets/search.js`), not Pagefind's ready-made
  box, lists each page found with up to three of its paragraphs: number (para. 12), the words around the ones
  found, marked, and a link to `#p12`. It uses the site's stylesheet, so it follows the reader's text size and
  colours. A list page lists its entries instead, each labelled in the page's Pagefind meta (`entry-<id>`): the
  Media Index's results are its items, "item 37", with a link to `#item-37`, and the References page's its works,
  as the text cites them ("Stengers 2005a"), with a link to `#stengers2005a`.
- **About this book** (the back matter; the publisher, 2026-11-23): Contributors & acknowledgements and the Colophon's
  Making this book and publisher's statement are in each edition's index like any page; what the build writes on the
  Colophon (the licence, versions and kit: `data-pagefind-ignore`) and the overview are in none; References and media
  is in each edition's index with its References, and in the latest text's with its Media Index too (see "Plan: back
  matter").
- **Only the reading text.** The template marks `<main>` of real pages for indexing (`data-pagefind-body`) and the
  page's title as the result's title. The Markdown views, `publication/`, `versions/` and `search/` are not indexed.
  Cards are left out (`data-pagefind-ignore`, set by `filters/cards.lua`), so the words in a card are found on the
  page it leads to; a page with only cards (Events) has nothing to find. Transcripts, captions and alt text are in.
  Each edition's References are in its index, and the Media Index in the latest text's (both on References and media); the media items' own
  pages, their short and former addresses and the editing view are in none (see "Plan: media register, item pages
  and the Media Index" and "Plan: the References page"). The References page's Copy buttons are interface, made by its
  script, so no index has them; the header, the menu panel included, is outside `<main>`. The text of a document's
  pages is in the latest text's index too, from its `/read/` page: only the text (`<div class="document-pages"
  data-pagefind-body>`), each page a place of its own labelled "page 3" (`entry-page-3`) with a link to `#page-3`;
  the page's facts, buttons and "Page 3" headings are left out (see "Plan: documents and zines").
- **Each edition searches itself.** The latest text and every frozen version get their own index (`pagefind/`) and
  search page (`/v0.1/search/`), so results in a frozen version lead to its permanent paragraph numbers. A frozen
  version's search page has a link that searches the latest text for the same words. Each index adds about 0.6 MB.
- **Without JavaScript** the search page says so and points to the whole book in Markdown, where the browser's own
  Find in page works.
- **Build and check.** `build.mjs` makes the indexes as its last step, so GitHub Actions and the previews need no
  change, and reports how many pages each holds. `check.mjs` confirms every edition has its search page and index.
- **Later.** WebVTT captions join the index when they exist (the media item pages stay out: the Media Index holds
  their words); filters (by section, or by route once "several routes" is settled) can be added with
  `data-pagefind-filter`.

## Plan: back matter

Agreed with the publisher on 2026-11-23, restructured the same day as below, and built in everytrickinthebook 1.16.0
(contract 0.8). The book's structure gets a back matter: the parts that follow its text, as in EPUB (`backmatter`),
LaTeX (`\backmatter`) and JATS and BITS (`<back>`, `<book-back>`), which pairs with front matter; British usage (Oxford
style) calls it end matter. The code, classes, data and these notes say `backmatter`; readers never see the term: they
see "About this book".

- **One menu entry.** "about" (the publisher's word, lower case like the other entries; first proposed as "end
  matter") replaces "media index" and "references", so the menu has five entries again, and the width at which it folds
  into the menu button was measured again and lowered from 63rem to 55.5rem. It is one setting,
  `FRAME.menu.backmatter` in `everytrick/build.mjs`. On wide screens it opens a small list: About this book (the
  overview), Contributors & acknowledgements, Colophon, References and media (the menu button pattern; Escape closes
  it); in the phone panel the list is an indented group under it; without JavaScript it is a plain link to the
  overview (see "Header" above). Each of these pages names "About this book" above its title, leading to the overview.
- **The overview**, `/about/`, one in every edition (the latest text and each frozen version): a short paragraph, then
  the three parts, each with its link and a line. Not numbered, not indexed.
- **Contributors & acknowledgements**, `/about/contributors/`: the contributors page, moved from
  `essays/contributors.md` to `about/contributors.md` (`/essays/contributors/` forwards to it; version 0.1 keeps its
  page where it was), followed by an "Acknowledgements" section for the author's own thanks, from
  `about/acknowledgements.md`, which is empty now and then shows nothing.
- **Colophon**, `/about/colophon/` (from `about/colophon.md`), in this order: "Making this book", Mattering Press'
  standard opening, "Books contain multitudes. … We would like to thank", left unfinished for the author; "Mattering
  Press", the publisher's statement in full (three paragraphs, the wording as the publisher's copy has it, "The Press’"
  included, with matteringpress.org a link); then, built, the book's licence (CC BY 4.0, linked) and a sentence that
  media items may carry other rights, which the Media Index gives item by item; and "Versions and kit", built: this
  edition's version and date and a link to all versions; the open data (`publication.json`, `media.json`, the Markdown
  views, the whole book in Markdown, the bibliography's downloads) in the format of the data contract, with its version;
  the publisher's own sentences, if `about/colophon-note.md` holds any (it is empty now); everytrickinthebook with its
  version, linked to its home and its list of changes; the typeface (Roboto), Pandoc, Pagefind, OpenSeadragon and the
  CSL citation styles with their licences (as `everytrick/NOTICE.md` lists them); and where the site is hosted (GitHub
  Pages). Making this book and the statement are the publisher's, not the book's text: a version frozen before they
  existed (version 0.1) shows the latest text's.
- **References and media**, `/about/bibliography-and-items/` (and `/v0.1/about/bibliography-and-items/`): the References
  page and the Media Index on one page, the References first, with a small "References | Media" switch at the top that
  leads to either part (`#references`, `#items`). Each entry keeps its anchor (`#hall2001`, `#item-37`), the Copy
  menus, the downloads (still in `references/`), the filters, the labels in search results and the indexing they had:
  the References in each edition's index, the Media Index in the latest text's only (a frozen version shows it but
  leaves it out of its index). Citations, the "Cited in" links, the item pages and the captions' pills lead to the new
  page directly. `/references/` (in each edition) and `/media-index/` (to `#items`) forward to it, keeping the fragment
  (a script with `location.replace`; a meta refresh without JavaScript); the editing view stays at
  `/media-index/edit/`.
- **Former addresses.** Besides those above, the preview's `/back-matter/` forwards to `/about/`,
  `/back-matter/contributors/` to `/about/contributors/` and `/back-matter/acknowledgements/` to the Colophon's
  `#making-this-book`.
- **The footer is lighter**: the book's title and licence, its version, and one link, "About this book", to the
  overview, in place of the links to all versions, the Media Index and the References page; the toolkit's credit line
  stays.
- **Routes, search and numbers.** The back matter belongs to no route and closes every route (see the note in "Plan,
  not yet confirmed: several routes through a book"). Contributors & acknowledgements and the Colophon's Making this
  book and statement are reading text: numbered by the paragraph rule and in the edition's search index. What the build
  writes (the licence, versions and kit) and the overview are not numbered and not indexed.
- **Reading order and data.** The back matter's pages (Contributors & acknowledgements, the Colophon's own text) close
  `readingOrder` in `publication.json` and the whole book in Markdown, `publication.md`, each marked
  `part: "backmatter"`, the others `part: "body"`, also in its `page.json`; `publication.json` gains `backmatter`, the
  overview and its parts. Citations whose page does not list their work, and `references` in `page.json`, lead to
  `about/bibliography-and-items/#<key>`. That is contract 0.8, whose paragraph rule is 0.7's, unchanged; no paragraph
  of an existing page changed its number.

## Plan: the peek view

Agreed with the publisher on 2026-11-28, who named it the peek view (until everytrickinthebook 1.29.0 it was
called the peek window in the changelog). A reader who clicked "How to cite" in a page's note landed in the middle of
About this book, with no way back but the browser's. The peek view shows such a section over the page being read,
so that a reader checks something without losing their place: the page stays where it was, and so do a podcast that
is playing and the reader's settings.

- **No text is written twice.** The window shows the section the link leads to, fetched from its own page and shown
  as it is there (the publisher, 2026-11-28: "no content change, just show it on a modal instead of the full page").
  It shows the section only, not the whole page: the heading the link names and everything under it, up to the next
  heading of the same level; or, if the link names something other than a heading, that element alone.
- **The window** floats over the page, which shows around it a little blurred; on a phone it fills the screen. A ×
  at the top right closes it and stays in place while the section scrolls. Esc, a click beside the window and the
  browser's Back close it too. The page behind does not scroll meanwhile.
- **Its head** names the page the section is from ("About this book"), as a link to where the link leads, for a
  reader who wants to stay there.
- **The link stays a link.** A link is marked `data-peek`. Without JavaScript, with Cmd/Ctrl-click, in print, and
  when the page cannot be fetched, it leads to the section on its own page as before. Whatever the window shows
  therefore has its own address.
- **What works inside it:** the section's links (they lead away, as on its page), the book's reference in the
  reader's style with Copy citation, and "Change the citation style", which opens the settings in the window.
  Pictures are shown plain, without the zoom viewer.
- **When to use it:** only for reference material a reader consults in the middle of reading; never for an essay,
  the Media Index or a document, which are places to go to.
- **Built** in everytrickinthebook 1.27.0 (28 November 2026) for its first use, "How to cite" in the page's note
  (`assets/peek.js`; the link in `build.mjs`, `pageNote`).
- **An item's number** (everytrickinthebook 1.28.0, after the publisher saw the first use on 2026-11-28): the number
  that starts a caption opens the facts of the item's page in the window: its number and addresses, where it
  appears, its credit and rights where the register has them, its files, and "To cite" in the reader's style with
  Copy citation. The picture or player is not shown again, since the reader is looking at it. The link's address
  stays the item's page, and the window's head ("Item 27 · its title") leads there. The link carries
  `data-peek="facts"`, which names what to show on the page it leads to (`<div class="item-about" id="facts">`). In
  the Media Index a number still leads to the item's page, which is where a reader of the index is going.
- **A reader's facts first** (the publisher, 2026-11-28; everytrickinthebook 1.29.0): the window and the item's page
  show the number, where the item appears, its credit, rights and source, and "To cite"; its addresses, versions,
  dates, storage and files are under "More about this item", a toggle with a chevron, closed. About this book says
  "Click the number to see the item's details".
- **The Bibliography's "Cited in"** (the publisher, 2026-11-28; everytrickinthebook 1.31.0): each passage a work is
  cited in ("Introduction, para. 2") opens in the peek view: the paragraph alone (or the margin note, figure,
  quotation or list item that holds the citation), with the citation marked, and "Introduction · para. 2" in its
  head, which leads to the passage on its page. A reader checks one passage after another without leaving the
  Bibliography. The link carries `data-peek="passage"`. "Listed in" still leads to the page's reference list.
- **The Collage's items** (the publisher, 2026-11-30; everytrickinthebook 1.33.0, previews only): an item's tile
  opens the whole of the item's page in a wider window: the picture, the recording in the browser's own player, the
  film, or a document's row of pages, with its caption, and its facts with Copy citation. A document opens here too,
  unlike elsewhere, because the Collage is for looking around; the whole document is a click away on its page. The
  picture leads to the item's page, where it can be zoomed. The link carries `data-peek="item"`. A page's tile still
  opens the page.
- **Later:** cross-references between chapters ("see para. 12") and notes that point elsewhere, when the new
  chapters bring them. Search results could show their paragraph first, but search already has its × back to the
  reader's place; left unless readers ask.
- **Considered and left** (2026-11-28): the names in a page's note, to Contributors (that section lists names
  only, so there is nothing to check); the citation popup's "Go to the reference list" (the popup already shows the
  reference, with Copy citation); the version notice, to Citations and versions (wait until the notice is seen in
  use). Search keeps its own page and its ×.

## Plan: Nirmal Puwar's films and Global Ecologies

Drafted on 2026-11-27 from Nirmal Puwar's answer of the same day, and agreed with the publisher the same day: one page
per Global Ecologies event, and the Events page's cards in order of the events' dates. The Absence/Presence films are
done (everytrickinthebook 1.26.1); the rest waits for the answers listed at the end of this plan.

Nirmal Puwar sent eleven films, all on Vimeo, all public now (plain addresses, no `h=` code), all uploaded by Mindriot
Productions. Six are in the book already, and five are not:

| Film | Vimeo | Length | In the book |
|---|---|---|---|
| Absence Presence video | 1219328656 | 4:13 | item 67, Absence/Presence |
| Absence Presence Panel Talk | 1120434948 | 1:11:54 | item 68, Absence/Presence |
| Monica Brown video 2 | 1089090280 | 9:15 | item 3, Monica Brown (copy on archive.org) |
| Bharti Parmar Video 3 | 1107181541 | 3:14 | item 8, Bharti Parmar (copy on archive.org) |
| Jon and Yoko Acorn Presentation | 1056434244 | 28:53 | items 55–57, Acorn (three parts on archive.org) |
| Bharti Parmar Video 1 | 1107177797 | 10:27 | not yet: Bharti Parmar |
| Bharti Parmar Video 2 | 1107179508 | 12:57 | not yet: Bharti Parmar |
| Monica Brown Video 1 | 1089087480 | 3:50 | not yet: Monica Brown |
| Monica Brown Video 3 | 1089098321 | 0:53 | not yet: Monica Brown |
| Duke Keats Performance | 1049645661 | 7:40 | not yet: Acorn |
| The Seeds of Vandana Shiva Talk | 873315975 | 56:40 | not yet: Global Ecologies (new) |

Nirmal Puwar confirmed these places ("You have guessed well") and that the Seeds of Vandana Shiva talk belongs to
Global Ecologies: three events held in the cathedral, whose other two films she is looking for.

- **The Absence/Presence films (done).** Both are public now. Their `video-embed` figures stay, with the plain player
  address (`https://player.vimeo.com/video/<id>`, no `?h=` code), which the build recognises since everytrickinthebook
  1.26.1. Their captions stay as they were, without the "Source: Vimeo" link to Vimeo's private review pages: the
  item's page links to the film. In the register, `source` became `https://vimeo.com/<id>` and the old address with
  its code went to `former_sources`, so version 0.1 still finds them.
- **The new films on existing pages.** Each is a `.ve-media https://vimeo.com/<id>` line with a caption: Bharti
  Parmar's Videos 1 and 2 next to her third film, under "A film with Bharti in the cathedral further supports the
  podcast discussion." (that sentence will need Nirmal Puwar's wording for three films); Monica Brown's Videos 1 and 3
  next to item 3; Duke Keats's performance on the Acorn page, after the films of the event. Each gets its number
  when the next version is frozen and shows a "new" pill until then. They went on the pages on 2026-11-27 with
  drafted captions ("Bharti Parmar, film 1", "Monica Brown, film 3", "Duke Keats, performance"), Bharti Parmar's
  before her third film, Monica Brown's after hers, so that Nirmal Puwar can write their captions in the editing
  view.
- **The items already in from archive.org stay there.** Items 3, 8 and 55–57 keep their archive.org copies, which keep
  the original files. Changing Acorn's three parts into the one Vimeo film would leave three numbered items on no page,
  which the build refuses; it would need a withdrawal, which the register has no rule for yet.
- **Global Ecologies: one page per event** (the publisher, 2026-11-27). Like Rocking It, Acorn and Walk, each event
  gets its own page, because the front matter holds one `held:` date and one list of authors, and each event is cited
  on its own. The Events page gets a short line introducing the series. **Its cards follow the events' dates** (the
  publisher, 2026-11-27): Walk (14 June 2023), the Seeds of Vandana Shiva (23 September 2023), Rocking It (2 March
  2024) and Acorn (14 September 2024), renumbered #01 to #04; the reading order follows the cards. The other two Global
  Ecologies events take their places by date. The introducing line waits for Nirmal Puwar's words. The first page, `essays/seeds_of_vandana_shiva.md`:
  - **Title:** "The Seeds of Vandana Shiva", subtitle "Story, Politics, Life and the Ravages of Biotech".
  - **Front matter:** `held: 2023-09-23`; authors, alphabetical, family name first: the panel (Georges Félix, Emellyne
    Forman, Marc Hammon, Greg Muldoon, Lopamudra Patnaik Saxena) and Nirmal Puwar, as for Acorn's speakers;
    `credits:` "Chair: Nirmal Puwar (Goldsmiths, University of London)", "Panel: …" with each panellist's affiliation
    (the publisher, 2026-11-28: the panel is in the credits, not the text), "Organising: Food Union; Critical
    Ecologies, Goldsmiths, University of London", "Tea: Live and Dye Garden".
  - **Text:** Nirmal Puwar's description of the event, in the past tense, with the place (the Chapter House Cinema at
    Coventry Cathedral). The quotation "Food is a weapon. When you control seed, you control life on earth." follows
    the first paragraph, its attribution in the same paragraph. The visitors' directions are left out.
  - **The film:** `.ve-media https://vimeo.com/873315975` with a caption, the panel discussion after the screening.
    The documentary itself, *The Seeds of Vandana Shiva*, directed by Camilla Denton Becket and James Becket (Becket
    Films), is in the page's references and the bibliography (`becket2022`), with the year of Nirmal Puwar's
    description, 2022 (listings give a first showing in November 2021). The directors are its `author`s: the
    citations filter needs an author for every entry.
  - **Card:** a still from the film, chosen by the publisher (a man in a turban speaking from the audience in the
    Chapter House Cinema), as `media/generic/seeds-of-vandana-shiva.jpeg`, 1600 px wide like the other cards.

  Built on 2026-11-27 (branch `seeds-page`) with the authors as drafted, at the publisher's word: the front matter's
  comment marks them TBC until Nirmal Puwar confirms them and their spelling. Readers see no mark.

  The other two Global Ecologies events follow the same way when their films and details arrive.
- **Credits.** Every film is Mindriot Productions'. The Acorn films are credited "Film: Jon Randle, Mindriot
  Productions" (confirmed by Nirmal Puwar on 2026-11-24); the same credit goes in `credit` for every film above, once
  she confirms it.
- **Order of work.** First the Absence/Presence films, which need no answer. Then the five new films on existing pages,
  once their captions are in. Then the Seeds of Vandana Shiva page. Then the other two Global Ecologies events. Each is
  its own branch and pull request.

Open questions for Nirmal Puwar. Those about items go through the editing view (`/media-index/edit/` on the
branch's preview), where she can fill in each film's caption and credit and leave a comment, and hand the changes
back; the rest go by email:

1. In the editing view: a caption for each of the five new films (what it shows, one line), and its credit ("Film:
   Jon Randle, Mindriot Productions" proposed for all, the Absence/Presence films included). The new films are put on
   their pages first with their Vimeo titles as drafts, so that the editing view lists them.
2. By email: the wording for three films on Bharti Parmar's page; whether the Seeds of Vandana Shiva panel are the
   page's authors, with their names as written here; the other two Global Ecologies events' films, dates, speakers,
   descriptions and organisers.

## Plan, not yet confirmed: Thoth

Proposed on 2026-12-14. **Not confirmed, and nothing has been written to Thoth.** It waits for the publisher's
reading and the answers in `EDITORIAL.md` (Bundle F) and, for some steps, the Thoth team's (below). It works out the
promise in "Plan: stable links, versions and print companions": book and chapter DOIs registered through Thoth,
pointing to the latest version, and each release archived.

Mattering Press keeps its metadata in Thoth Open Metadata (<https://thoth.pub>): the publisher
`17d701c1-307e-4228-83ca-d8e90d7b87a6` with one imprint, Mattering Press (`cb483a78-851f-4936-82d2-8dcd555dcda9`),
315 works, DOIs under `10.28938`. Thoth sends what it holds on: DOIs to Crossref, ONIX and other records to
libraries and platforms. *Hear Here* is not in Thoth yet. Everything below about Thoth was read from its source
(`thoth-pub/thoth`, version 1.19.0 of 11 December 2026) and its public API on 2026-12-14; where it was inferred
rather than read, it says so.

### What Thoth is like, for this book

- **Every record is public at once.** Thoth has no draft. A work marked `FORTHCOMING` can still be changed or
  deleted, but it is in the public API and the exports from the moment it is written. Once a work is published
  (`ACTIVE`, `WITHDRAWN` or `SUPERSEDED`), only Thoth's staff can delete it or make it forthcoming again.
- **DOIs are registered by themselves.** Mattering Press is on Thoth's automatic Crossref deposit, which runs every
  hour: a DOI written in Thoth is registered with Crossref within the hour, and every later change to the work is
  deposited again. The DOI leads to the work's landing page (`landingPage`). Thoth does not make DOIs up: the
  publisher chooses them (Mattering's are made from ISBNs, `10.28938/9781912729012`). A chapter is deposited with its
  book only if it has a DOI of its own; none of Mattering's 290 chapters has one yet.
- **A book in Thoth** is a work (`MONOGRAPH` or `EDITED_BOOK`) with titles, abstracts, languages, contributions
  (each linking a contributor to the work with a role), publications (one per format: `PAPERBACK`, `PDF`, `EPUB`,
  `HTML` …), each with locations (where it can be read; one is canonical), and relations. A chapter is a work of its
  own (`BOOK_CHAPTER`) that the book `HAS_CHILD`. Mattering's *The Value Economy*, forthcoming, already has an `HTML`
  publication with an ISBN; the 2023 *Ethnographic Case* has one whose canonical location is on
  processing.matteringpress.org.
- **Versions in Thoth are editions.** "Thoth supports versions" means one work per edition, each with its own edition
  number, DOI and ISBNs; the older edition becomes `SUPERSEDED` and the two are linked `REPLACES` / `IS_REPLACED_BY`,
  which Thoth sends to Crossref as a Crossmark "new edition" (Mattering's imprint has a Crossmark policy). Thoth has
  no record for a version inside an edition, and its Crossref deposits carry no `hasVersion` / `isVersionOf`
  relations. Thoth keeps a history of every change, but only for itself; it is not in the API.
- **The Ethnographic Case, the precedent, is linked wrongly.** Its 2023 second edition is recorded as a *chapter* of
  the 2017 first (`HAS_CHILD`), not as replacing it, so Thoth cannot make a Crossref deposit for the 2017 edition
  ("Chapters cannot have Edition numbers"). For Mattering to fix, whatever happens with this book (E30).
- **Writing** is through Thoth's GraphQL API (`https://api.thoth.pub/graphql`) with a token from Thoth's sign-in
  service (ZITADEL). A person signs in in Thoth's web app; a script needs a personal access token, which belongs to
  a service account that only Thoth's staff can create. Rights are per publisher: ordinary editing
  (`PUBLISHER_USER`), changing a work's status or dates (`WORK_LIFECYCLE`), and uploading files (`CDN_WRITE`, for
  publishers on the Obelisk package and above).
- **Reading** needs nothing: the API answers anyone, from a browser too, and `https://export.thoth.pub` gives each
  work as JSON, BibTeX, CSV, ONIX, MARC or a Crossref deposit (`/specifications/<spec>/work/<workId>`).
- **A test server**, `https://api.test.thoth.pub` (with `export.test.thoth.pub`), runs the same version with a copy
  of the data, Mattering Press included, under the same ids. Writing there needs a role granted by Thoth's staff in
  its own project. Thoth can also run on one's own computer (Docker for its databases and sign-in service, Rust for
  the API); the README is out of date, the Makefile is right.

### Package, distribution and archiving

- **Mattering Press is on Thoth's free level** (Oasis), the publisher believes (2026-12-14). Thoth's site describes it
  as the records and their exports. Crossref registration, sending books to platforms, archiving, and hosting files in
  Thoth (`CDN_WRITE`) belong to the paid levels (Obelisk and above).
- **Thoth's own data say more.** Its public API lists Mattering Press among the publishers whose books it sends,
  automatically, to Crossref (every hour), the Internet Archive (daily), Zenodo (monthly), OAPEN and DOAB, Project
  MUSE, JSTOR, EBSCO, ProQuest Ebook Central, Google Play and BKCI (`publishersByDistributionPlatform`, 2026-12-14;
  the schedules from `docs/publisher-services/platform-inventory.md` in Thoth's source). These may be older
  arrangements, from before the levels. Which of them are live, and what they send for a forthcoming work or an
  `HTML`-only book, is for the Thoth team to say (T3, T4). Until then this plan treats them as live: nothing goes to
  Thoth with a DOI or a published status.
- **Archiving a web book is ours to do.** Thoth's archives (the Internet Archive, Zenodo, Figshare, Cambridge
  University Library) take the files of a publication, a PDF or EPUB, as far as the source shows; an `HTML`
  publication may hold a file (`.html`, `.htm` or `.zip`), but only on a paid level and only for a work with a DOI.
  So, as "Plan: stable links, versions and print companions" says: each release is archived by us, as a fixed
  snapshot (the site package as a ZIP, a web archive file (WARC), the whole-book Markdown and the media masters),
  deposited with Zenodo as a new version of one record, plus Wayback Machine captures of every page. Zenodo's record
  goes into Thoth as the `ZENODO` location of the `HTML` publication. If Thoth's own Zenodo deposit is live for
  Mattering, the two must not make two records of the book (T8). Making the snapshot is a later step, not built.

### Through the API, not by hand

Version 0.1 alone is about a hundred entries in Thoth's forms: the book, 15 chapters, 18 people new to Thoth, 33
contributions, a publication, two locations, 15 relations. Each later version adds a location, and new or changed
chapters and credits. Typed by hand, the credits in Thoth would drift from the credits on the pages. So the book's
data go to Thoth from the repository, by a script, as every other view of the book is made from it.

The script is `everytrick/scripts/thoth.mjs` (everytrickinthebook 1.36.1). It writes nothing to Thoth unless told to:

- `npm run thoth -- 0.1` reads version 0.1's `publication.json` and `page.json` files (from `_site/v0.1/`, or from the
  public site), `versions.json` and `thoth.json`, and writes the plan to `_thoth/v0.1/` (not in Git): `plan.json`,
  `mutations.graphql` (every mutation with its variables, in order, readable as a checklist) and `undo.graphql`
  (deleting what the plan creates, while it is still forthcoming). It checks the plan against Thoth's rules first
  and lists what has to be settled.
- `--check` asks Thoth's public API, reading only, whether the book's DOI is taken and whether its people are already
  in Thoth.
- `--run --endpoint <url>`, with a token in `THOTH_TOKEN`, runs the plan against that API, step by step, and writes
  the ids it created, and how to delete them, to `_thoth/v0.1/created.json` after each step. There is no default
  address; Thoth's production API is refused without `--production` as well; a published status, or a plan with
  DOIs, is refused until settled.

If no token can be had, the same `mutations.graphql` is the list for typing the records into Thoth's web app: the
design does not wait for Thoth's answer.

`thoth.json`, at the root of the repository, holds what Thoth needs that the book's data do not: the imprint, the
work's type, status, edition, DOI, landing page, licence, copyright holder and place, the abstracts, the language,
the publication's type and ISBN, how the pages' roles map onto Thoth's, which pages are chapters, their DOIs, and the
ids or ORCIDs of people already in Thoth. Its values now are the defaults of Bundle F.

### From the book's data to Thoth's

| everytrick | Thoth |
|---|---|
| the book (`publication.json`) | a work, `MONOGRAPH` (E24), edition 1, imprint Mattering Press, `reference` `hearhere` |
| `title` `Hear Here: Spatial Practices` | a title, `Hear Here` with the subtitle `Spatial Practices`, locale `EN`, plain text |
| `authors` (`PUBLICATION` in `build.mjs`) | a contributor for each, and a contribution `AUTHOR`, main |
| `language` `en` | a language, `ENG`, original |
| the home page's opening | the long abstract, in `thoth.json`; a short one (under 350 characters) to write (E29) |
| `FRAME.licence` | `license`, `https://creativecommons.org/licenses/by/4.0/` (E21) |
| the site, `siteUrl` | the work's `landingPage`, where the DOI leads (E26), and the canonical location of an `HTML` publication (`PUBLISHER_WEBSITE`, landing page and full text) |
| a frozen version (`versions.json`, `publication.json`'s `url`) | a further location of the `HTML` publication, `OTHER`, not canonical, at `/v<id>/`; `OTHER` is the only platform that may repeat. Its `date` is the work's `publicationDate` |
| a page of the body with an author and numbered paragraphs (`readingOrder`, `part` `body`) | a chapter: a `BOOK_CHAPTER` work, `reference` `hearhere:<page id>`, its title, its `landingPage` the page in the latest text, the book's licence and date; the book `HAS_CHILD` it, in reading order (Thoth adds `IS_CHILD_OF`). Fifteen pages in version 0.1; not the home page, Events, Conversations or the back matter (E23) |
| a page's `credits` | contributions to its chapter: `author` as `AUTHOR` (main), `interviewer` as `CONTRIBUTIONS_BY`; `producer` and `transcript-editor` are not sent, for Thoth has no such roles (E25, T7). Names as `{ given, family }` become first, last and full name |
| a person named on several pages | one contributor, matched by "Family, Given", or by the id or ORCID in `thoth.json` |
| `credit_list`, media credits, references, items | not sent now. Thoth can take references (`createReference`) and additional resources (audio, video, images); later, if wanted |
| a chapter's DOI | in `thoth.json`, chosen by the publisher (E26): one by one in `dois`, or by a pattern such as `{book}.{page}` (`10.28938/….walk`) |

Thoth keeps things this book does not: ISBNs, prices, subjects (Thema, BIC, keywords), funding, series, the press's
own notes. Those are the press's, entered in Thoth, and the script never touches them.

### Which way the data go

- **To Thoth, from the repository:** the book, its chapters, titles, credits, licence, its locations. The repository
  is the source, as for everything else; a change to a credit is made on a page and reaches Thoth with the next
  version. Updating records already in Thoth (a renamed chapter, a new credit) needs the script to read what is
  there first, by `reference`, and change only what differs; that is the next step after the first record, not built
  yet.
- **DOIs stay in the repository too.** The publisher chooses them, so they are known before Thoth has them;
  `thoth.json` holds them. The build will show a DOI only once it is registered: `--check` asks Thoth (and
  `doi.org`) and the answer is recorded in the repository, so a build never depends on Thoth being up and a frozen
  version always builds the same. Then the page's note shows the chapter's DOI, as a plain link ("A DOI joins it ...
  once Thoth registers one", "Plan: copying citations"), How to cite and the citations add it, and `page.json` and
  `publication.json` get `doi` (a new contract version). Not built yet.
- **From Thoth, nothing else.** Thoth's exports are for others (libraries, platforms, Crossref). The book could link
  to them (its BibTeX or ONIX at export.thoth.pub) from Licence and versions.

### Versions, DOIs and editions

- **One work, one DOI, for the book; one for each chapter; all leading to the latest text.** Version 0.1, 0.9, 1.0
  and the versions after are one edition in Thoth, each a location of its `HTML` publication. A DOI resolves to the
  latest text (`https://hearhere.matteringpress.org/`, and each chapter's page there), whose notice and version list
  lead to every frozen version, and every frozen version leads to the newest. Crossref allows a DOI's address to be
  changed later (the deposit is made again), so this can change.
- **A new edition is a new work.** When the book changes so much that it is another book (the publisher decides;
  proposed: a new first number, version 2.0), it becomes a new work in Thoth, edition 2, with new DOIs, `REPLACES`
  the first, which becomes `SUPERSEDED`; Crossmark tells readers of the first. Its chapters are new works too.
- **A DOI for each version, if wanted, comes from the archive, not from Thoth.** Crossref's guidance is a new DOI for
  a significant change. Zenodo gives every deposit a DOI and a "concept" DOI for all its versions; depositing each
  release's snapshot there (below) gives each frozen version a citable, permanent DOI, which the version's location
  in Thoth and its notice can name. Thoth would carry only the concept record (`ZENODO`, one per publication).
- **Before version 1.0** the book is under review. Proposed: the work stays `FORTHCOMING`, without DOIs, until version
  1.0, and the publisher makes it `ACTIVE` then, in Thoth's web app (E27).

### A safe test

In order; each step needs the one before it, and every step that writes needs the publisher's go.

1. **Done, writing nothing (2026-12-14).** The plan for version 0.1 (103 mutations), read from the public site; every
   mutation and its variables checked against Thoth's schema, read from its public API, with no errors; the script
   run against a stand-in server on this computer, which answers like Thoth, to check the order, the ids and the undo
   list; and `--check` against Thoth's public API (the imprint is there; nobody from the book is in Thoth yet, but
   Julien McHardy is, from another press's book).
2. **Settle Bundle F** with the publisher, and ask the Thoth team the questions below.
3. **Thoth's test server**, once Thoth's staff have given a token there: run the plan with `--endpoint
   https://api.test.thoth.pub/graphql`, `FORTHCOMING` and without DOIs; read the records back in the test web app and
   in `export.test.thoth.pub` (ONIX, the Crossref deposit, BibTeX), then delete them with `created.json`.
   Alternatively, or first, Thoth on this computer with Docker, which needs nobody.
4. **Thoth itself**, with the publisher's go: the same, `--production`, `FORTHCOMING`, without DOIs, so that Crossref
   is not touched. The record is public from then on and goes out in exports, and perhaps to the services Thoth
   sends Mattering's books to (T3); while forthcoming it can still be changed or deleted.
5. **DOIs**, when the publisher has chosen them: add them to `thoth.json`, update the records; Crossref has them
   within the hour.
6. **Published**: the publisher makes the work and its chapters `ACTIVE` in Thoth's web app, at version 1.0.

### Questions for the Thoth team

To send together (the publisher, who knows them). Nothing above waits for the answers, except writing.

| | Question | Why | Until answered |
|---|---|---|---|
| T1 | Can Mattering Press have a service account and personal access token for scripts, limited to Mattering Press, with `PUBLISHER_USER` (and later `WORK_LIFECYCLE`)? How long does a token last? | Writing by script | The plan is the checklist for the web app |
| T2 | Can we test on `api.test.thoth.pub` with a token there? Does the test server send anything on (Crossref, platforms, archives)? Is its data reset? | The test in step 3 | Thoth on our own computer |
| T3 | Is a `FORTHCOMING` work without a DOI sent anywhere: to Crossref, the Internet Archive, Zenodo or the platforms? Does the Crossref deposit include chapters with DOIs of an `HTML`-only book? | Whether a test record leaves Thoth | No DOIs, forthcoming, in any test |
| T4 | We believe Mattering Press is on the free level, yet the API lists it for automatic distribution to Crossref, the Internet Archive, Zenodo, OAPEN, DOAB, MUSE, JSTOR, EBSCO, ProQuest, Google Play and BKCI. Which of these are live for us, and what would each do with this book's records? | What a record in Thoth sets going | All treated as live |
| T5 | Is an `HTML` publication without an ISBN fine, for exports and distribution? Do OAPEN, DOAB and the others take an `HTML`-only book? | Distribution | No ISBN |
| T6 | Frozen versions as `OTHER` locations of one `HTML` publication: fine, or better as something else? Would Thoth consider a label on a location, or Crossref relations (`hasVersion`) for versions? | Versions | `OTHER` locations |
| T7 | Roles for interviewer, producer and transcript editor (ONIX has some)? | Credits of the podcasts | Interviewer as "contributions by" |
| T8 | Can Thoth archive a web book (its pages as a ZIP, or a web archive, WARC), and on which level? If Thoth deposits Mattering's books with Zenodo, how do we keep it from making a second record beside ours? | Archiving | Zenodo by us |
| T9 | About a hundred mutations in a row: any limit to keep to? | Writing by script | One at a time |
| T10 | The Ethnographic Case: should its second edition `REPLACE` the first (now linked as a chapter), and is that ours to change? | Mattering's records | As it is |

### What this does not change

The site, its pages, their data and the frozen versions are as before: the script only reads them. The version
stamp, paragraph numbers and citations are unchanged until DOIs are registered.

## Plan, not yet confirmed: several routes through a book

Discussed with the publisher on 2026-11-21. **Not confirmed and not built.** It waits until the materials that go into the new chapters are known; review it then, settle the open questions below, and only then mark it agreed.

The idea: a book can have more than one table of contents. Each is a route of its own, with its own chapters holding different material, not just the same pages in another order. For this book: route A by kind of material (Podcasts, Events, Experimental index, Conversations, Songs) and route B by object (Acorns, Rocks, and others to come).

- **Three kinds of page.** *Material* (a podcast episode, an event, a conversation, a song, the zine index) has its own address, paragraph numbers, reference list and later DOI, and belongs to no route; it can appear in several. *A chapter* (Podcasts, Acorns) is a page with its own text that gathers material, with cards and, if wanted, extracts and media from material pages. *A route* is a list of chapters in order. `essays/podcasts.md` is already a chapter in this sense; route B adds new chapter pages.
- **All routes are equal.** One is marked as the route a reader starts on; none is "the" contents with the others as extras.
- **Declared on the home page.** Each route is a heading with the class `route` followed by the list of its chapters, the starting one with `start=true`:

  ```markdown
  # Materials {.route start=true}

  - [Podcasts](./essays/podcasts.md)
  - [Events](./essays/events.md)

  # Objects {.route}

  - [Acorns](./essays/acorns.md)
  - [Rocks](./essays/rocks.md)
  ```

- **Books with one table of contents.** A home page without `.route` headings works exactly as now (the menu is the route). A second route is opt-in.
- **Order and sections per route.** The build works out a reading order, previous and next, and the section label of each page once per route, with today's rule (the chapters in turn, each followed by the pages its cards lead to). A page can be in Podcasts on one route and in Rocks on the other.
- **What readers see.** The home page shows the book's title, cover and introduction, then every route's contents, the starting route first. The header has a route switch beside the menu ("Materials | Objects"), plain links like the Page / Markdown switch, and the menu shows the chapters of the current route. A chapter page belongs to one route and always shows it. A material page on several routes shows the route the reader came from (with JavaScript; without it, the starting route) and names its places ("In Podcasts · in Rocks"). Switching route on a material page stays on the page if the other route has it, otherwise goes to that route's contents.
- **Paragraph numbers.** Every page numbers its own text, chapter pages included. Extracts keep their source's numbers ("Nassar, para. 12–18") and link back to it; they do not count in the chapter's series. That is a new rule for extracts only, in a new contract version; the numbering of existing pages does not change. Routes reorder pages, not paragraphs, so a paragraph's number is the same on every route.
- **Extracts are named, not numbered** (note added 2026-11-22). An extract should point at its passage by a name given to that passage in its source page, not by paragraph numbers (`#p12-p18`), because those move when the source changes above the passage, and the chapter would then silently show other paragraphs. The build works out the numbers for the extract's label ("Nassar, paras 12–18") at every build. This matters only if chapters show extracts (open question 2).
- **References.** Stay at the end of each page. An extract brings the references cited in its paragraphs. A citation whose work its page does not list links to its entry on the References page (see "Plan: the References page").
- **Media.** Every media item keeps its one number from the media register on every route; lists of media follow the route's order (see "Plan: media register, item pages and the Media Index").
- **Back matter** (note added 2026-11-23): the back matter, which readers know as About this book (Contributors &
  acknowledgements, Colophon, References and media; see "Plan: back matter"), belongs to no route and closes every
  route: each route's reading order and
  its `publication.md` end with it.
- **Build and contract.** `publication.json` gets `routes`, each with its own reading order; `readingOrder` stays and means the starting route. Each route gets its own `publication.md`. An extract block (`::: {.extract from="essays/aya_nassar.md#p12-p18"}`) is filled in from the source page. The contract and the toolkit's version go up.

Open questions:

1. The word readers see for a route: "route", "contents", "way through" or another.
2. Whether chapter pages show extracts and media from material pages, or only cards. Cards alone are the smaller job.
3. Which pages get DOIs: only the contributions, or also chapter pages with authored text.
4. File names: `essays/acorn.md` is the Acorn event, so the Acorns chapter needs another name, or the event page is renamed with a redirect.

## House style for the web edition

A summary of the Mattering Press house style (Formatting & Style Guide, August 2025) as it applies to the build. The guide itself is not kept in this public repository; ask the publisher for it.

- **Citation:** MHRA-based author-date. In the text: `(Nassar 2026: para. 12)`, with paragraph numbers used where there are no pages. Reference list in MHRA bibliography form: single quotation marks, chapter titles in sentence case, book titles in italics, online sources as `<URL> [accessed 19 November 2026]`. No stock CSL style matches exactly, so the build will carry its own, tested against the guide's examples.
- **Figures:** on the web every media item shows its own number from the media register, and its item page gives it beside its word-based address. In print, figures are numbered `Fig. 6.4` (chapter, then image) for the printed route when it is exported, with the item's short address and QR code (the publisher, 2026-11-22, replacing `Fig. 2.3` everywhere; see "Plan: media register, item pages and the Media Index"). The photographer or source goes in the caption: the item's credit.
- **Text:** British spelling (-ise), single quotation marks with double ones for quotes inside quotes, en dashes with spaces for parenthetical clauses. This also applies to the site's own interface text.
- **Images online:** our own rule, not the guide's. Each image is published in several widths (800, 1200, 1600 and 2400 px), JPEG at about quality 82, chosen by the browser through `srcset`, with deep zoom from the full-resolution original.

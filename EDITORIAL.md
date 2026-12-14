# Open editorial decisions

The questions about the book's content that are still open, kept here so that they can be sent in bundles and
settled together. Update this file in the same branch as the change that raises or settles a question. This repository
is public: no contact details, permission letters or private correspondence here, only the questions and their
answers.

How to use it:

- **Bundles** are what goes to one person at one time. When a bundle is sent, write the date beside it; when it is
  answered, move each answered question to "Settled" with the answer and the date, and make the change on a branch.
- Each question has a number that is never reused (E1, E2 …), so that an email or a pull request can refer to it.
- **Default** is what the book does until the question is settled. Nothing on a public page says that something is
  open.
- **Status to check** marks a question whose state was not known when this file was started (28 November 2026).

## Bundle A: films and Global Ecologies

For Nirmal Puwar. Drafted 27 November 2026 (email in the publisher's hands); not yet sent.

| | Question | Where | Default until answered |
|---|---|---|---|
| E1 | A caption for each new film, one line saying what it shows | Bharti Parmar films 1 and 2, Monica Brown films 1 and 3, Duke Keats's performance (Acorn), the Seeds of Vandana Shiva panel | Drafts from the Vimeo titles ("Bharti Parmar, film 1") |
| E2 | The credit for every film by Mindriot Productions: "Film: Jon Randle, Mindriot Productions", as for Acorn? | The six new films and the two Absence/Presence films (items 67, 68) | No credit shown |
| E3 | The wording for three films on Bharti Parmar's page, which says "A film with Bharti in the cathedral further supports the podcast discussion." | `essays/bharti_parmar.md` | The sentence as it is |
| E4 | The authors of the Seeds of Vandana Shiva page: the panel and Nirmal Puwar, as for Acorn's speakers, and the spelling of their names (Georges Félix, Emellyne Forman, Marc Hammon, Greg Muldoon, Lopamudra Patnaik Saxena) | `essays/seeds_of_vandana_shiva.md`, front matter (marked TBC there) | As drafted; citations use them |
| E5 | The other two Global Ecologies events: films, dates, places, speakers, descriptions, organisers | New event pages, one each | Not in the book |
| E6 | A line introducing the Global Ecologies series on the Events page | `essays/events.md` | No line |
| E7 | The documentary's year: Nirmal Puwar's description says 2022; listings give a first showing in November 2021 | Seeds of Vandana Shiva page and the bibliography (`becket2022`) | 2022 |

E1 and E2 can be answered in the editing view, which lists every item with fields for its caption and credit, and
"Hand over changes" to send them back: <https://seeds-page.hearhere-preview.pages.dev/media-index/edit/> (the preview
with the six new films). The rest by email. See "Plan: Nirmal Puwar's films and Global Ecologies" in `DEVELOPMENT.md`.

## Bundle B: pictures, captions, credits and rights

For Nirmal Puwar, through the editing view. Status to check: an earlier round on captions and alt text was prepared
on the branch `captions-alt-text` (23 November 2026), whose editing view is kept until the author has replied:
<https://captions-alt-text.hearhere-preview.pages.dev/media-index/edit/>. It predates the new films; the one for
Bundle A has them.

| | Question | Where | Default until answered |
|---|---|---|---|
| E8 | Captions and alt text of the pictures | Every page, through the editing view | As they are |
| E9 | Who took which photograph of the walk and of Acorn; they are not told apart yet | `essays/walk.md`, `essays/acorn.md`, their credits lists | The photographers are named in the pages' credits lists |
| E10 | Rights for the items whose rights are not yet known (most of them) | `media/register.csv`, `rights` | Nothing shown |
| E11 | Alt text for the cards' pictures on the home page and the Events page, which have none | `README.md`, `essays/events.md` | None (the build warns) |

## Bundle C: podcast transcripts

For Nirmal Puwar. Status to check: an email asking her to confirm 24 corrections found while timing the transcripts
was drafted on 22 November 2026.

| | Question | Where | Default until answered |
|---|---|---|---|
| E12 | The 24 transcript corrections | The podcast pages | Corrected as proposed |

## Bundle D: the publisher's decisions

For the publisher (Mattering Press).

| | Question | Where | Default until answered |
|---|---|---|---|
| E13 | Transcripts of the films (whisper drafts, edited; shown beside the film and in full on its item page): whether, who edits them, and the speakers' agreement | Every film | No transcripts |
| E14 | Several routes through the book: confirm the plan once the new chapters' materials are known, and its four open questions | "Plan, not yet confirmed: several routes through a book" in `DEVELOPMENT.md` | One table of contents |
| E15 | The press's thanks in the Colophon ("We would like to thank" is unfinished) and the author's Acknowledgements | `about.md`, `about/acknowledgements.md` | Not shown |
| E16 | The book's title on the press's catalogue page, "Here Here: Spatial Practices", and its link to the new address | matteringpress.org/books/herehere | As it is |
| E17 | When to freeze the review version for the second peer review (`v0.9-review2`) | `versions.json` | Not frozen |
| E20 | Stills of films the book embeds but does not own, kept as copies to show those films in the Collage and the Items: Family Talk with Monica Brown and the Barbara Walker video, both on YouTube (`media/stills/`). Keep them, or show those two without a picture? | `media/stills/family-talk.jpg`, `media/stills/barbara-walker-video.jpg` | Kept |

## Bundle E: the Collage

For Nirmal Puwar: a first look at the Collage, a way into the book through its pages and items, before it is public.
Drafted 30 November 2026; not yet sent. Its preview, kept until she has replied and updated as the Collage changes:
<https://collage-review.hearhere-preview.pages.dev/collage/> (open to anyone with the address, not listed anywhere,
not indexed; see "Plan: Collage beta" in `DEVELOPMENT.md`).

| | Question | Where | Default until answered |
|---|---|---|---|
| E18 | Themed routes in the Collage, like the first prototype's Rock, Glass Chapel, Live and Dye Garden and Archive: whether to offer them, which themes, and which pages and items belong to each (it may be the same answer as E14, for the publisher) | The Collage, on previews ("Plan: Collage beta" in `DEVELOPMENT.md`) | Filters by the book's sections only |
| E19 | Her response to the Collage: what is missing, what should not be there, which pictures or titles do not work as tiles | The Collage preview above | As built |

## Bundle F: the book in Thoth

For the publisher (Mattering Press). Drafted 14 December 2026, with "Plan, not yet confirmed: Thoth" in
`DEVELOPMENT.md`, which explains each question; not yet sent. Nothing is written to Thoth until E22 is answered. The
defaults are in `thoth.json`.

| | Question | Where | Default until answered |
|---|---|---|---|
| E21 | The licence: the book says CC BY 4.0 (footer, colophon, `LICENSE.md`); every other Mattering Press work in Thoth that has a licence is CC BY-NC-SA 4.0. Which is right for *Hear Here*? | `FRAME.licence` in `everytrick/build.mjs`, `thoth.json` | CC BY 4.0, as the site says |
| E22 | A first record in Thoth: go ahead, first on Thoth's test server, then in Thoth itself, forthcoming and without DOIs? (A record in Thoth is public at once and sent on.) | "A safe test" in the plan | Nothing written |
| E23 | Which pages are chapters, each with its own record and later its own DOI: the fifteen with an author and numbered paragraphs (Introduction, Podcasts, the eight podcasts, the three events, Experimental index, Absence/Presence), not Events, Conversations or the home page? (The same as open question 3 of the routes plan.) | `thoth.json`, `chapters` | Those fifteen |
| E24 | The book's type in Thoth: a monograph by Nirmal Puwar with chapters by others (as it is cited), or an edited book (as Boxes)? | `thoth.json`, `work.workType` | Monograph |
| E25 | Thoth has no role for an interviewer, a producer or a transcript editor. Name Nirmal Puwar on the podcasts as "contributions by", and leave Duncan Whitley and Phavine Phung out of Thoth, until Thoth has such roles? | `thoth.json`, `roles` | As proposed |
| E26 | DOIs: when (proposed: at version 1.0), their form (the book's from an ISBN, as Mattering's others; the chapters' its DOI and the page's name, `….walk`), and where they lead: the book's site, the latest text, rather than the catalogue page as for the other books | `thoth.json`, `work.doi`, `work.landingPage`, `chapters` | No DOIs; the site |
| E27 | The record's status before version 1.0: forthcoming until 1.0, or published since version 0.1 (20 November 2026)? | `thoth.json`, `work.workStatus` | Forthcoming |
| E28 | An ISBN for the web edition, as *The Value Economy*'s `HTML` publication has? | `thoth.json`, `publication.isbn` | None |
| E29 | A short description (under 350 characters) and subjects or keywords for Thoth; the long one is the home page's opening | `thoth.json`, `abstracts` | The long one only |
| E30 | In Thoth, *The Ethnographic Case*'s 2023 second edition is recorded as a chapter of the 2017 first, which stops Thoth from depositing the first with Crossref. Fix it (the second edition replacing the first)? Not about this book, found on the way | Thoth, Mattering's records | As it is |

## Settled

Answered questions, newest first, with the answer and its date.

- **The Collage's arrangement, filters and pages** (28 and 30 November 2026, the publisher): a house arrangement rather
  than reading order; a page for every filter; the book's sections; Conversations to become a section with several
  conversations; a page's tile leads to the page, an item's opens in the peek view.
- **Places for the new films** (27 November 2026, Nirmal Puwar): Bharti Parmar's films on her page, Monica Brown's on
  hers, Duke Keats's on the Acorn page; the Seeds of Vandana Shiva talk is a Global Ecologies event.
- **Global Ecologies pages** (27 November 2026, the publisher): one page per event; the Events cards in order of date.
- **The Seeds of Vandana Shiva panel** (28 November 2026, the publisher): named in the page's credits, with their
  affiliations, not in its text.

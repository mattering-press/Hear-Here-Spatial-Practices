// SPDX-License-Identifier: AGPL-3.0-or-later. Part of everytrickinthebook, https://everytrick.org/. Copyright © 2026 Studio Julien McHardy (SJMcH) and the everytrickinthebook contributors. See NOTICE.md.
// Turns a frozen version of the book into the GraphQL mutations that would record it in Thoth Open Metadata
// (https://thoth.pub): the book as a work with its title, abstract, language, author and HTML publication, a location
// for the latest text and one for the version, and each chapter as a work of its own with its title, credits and its
// place in the book. See "Plan, not yet confirmed: Thoth" in DEVELOPMENT.md. It reads the version's publication.json and page.json files
// (from a local build, or from the public site), versions.json, and thoth.json at the root of the repository, which
// holds what Thoth needs that the book's data does not.
//
// Writing to Thoth publishes: every record, even a forthcoming one, is public at once and is passed on to other
// services. So the script writes nothing to Thoth unless it is given --run and an endpoint, and it refuses Thoth's
// production API unless --production is given as well. Only the publisher decides to run it.
//
//   npm run thoth -- 0.1                    the plan for version 0.1: a summary, and in _thoth/v0.1/ the mutations
//                                           (plan.json, mutations.graphql) and how to undo them (undo.graphql)
//   npm run thoth -- 0.1 --check            the same, and asks Thoth's public API (reading only) whether the book's
//                                           DOI and its people are already there
//   npm run thoth -- 0.1 --from <dir|url>   reads the version from a build (../_site/v0.1/) or the site
//                                           (https://hearhere.matteringpress.org/v0.1/); the default is the build if
//                                           there is one, else the site
//   npm run thoth -- 0.1 --settings <file>  takes the settings from another file than thoth.json, for example one
//                                           with the imprint of Thoth's test server
//   npm run thoth -- 0.1 --run --endpoint <url>   runs the plan against that API with the token in THOTH_TOKEN, and
//                                           writes the ids it created to _thoth/v0.1/created.json
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PUBLIC_API = 'https://api.thoth.pub/graphql';
const SITE = 'https://hearhere.matteringpress.org/';

const { values, positionals } = parseArgs({ allowPositionals: true, options: {
  from: { type: 'string' }, out: { type: 'string' }, check: { type: 'boolean', default: false },
  run: { type: 'boolean', default: false }, endpoint: { type: 'string' }, production: { type: 'boolean', default: false },
  status: { type: 'string' }, settings: { type: 'string' } } });
const fail = (message) => { console.error(message); process.exit(1); };
const id = positionals[0];
if (!id) fail('Which version? For example: npm run thoth -- 0.1');

// ---- What the book says ----------------------------------------------------------------------------------
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const settings = readJson(values.settings ? resolve(values.settings) : join(REPO_ROOT, 'thoth.json'));
const version = readJson(join(REPO_ROOT, 'versions.json')).versions.find((v) => v.id === id);
if (!version) fail(`Version ${id} is not in versions.json. Only a frozen version can be recorded in Thoth.`);

const localBuild = join(REPO_ROOT, '_site', `v${id}`);
const from = values.from || (existsSync(join(localBuild, 'publication.json')) ? localBuild : `${SITE}v${id}/`);
const remote = /^https?:\/\//.test(from);
async function load(path) {
  if (!remote) return readJson(join(from, path));
  const res = await fetch(new URL(path, from.endsWith('/') ? from : `${from}/`));
  if (!res.ok) throw new Error(`${res.status} for ${res.url}`);
  return res.json();
}
const publication = await load('publication.json');
if (publication.version?.id !== id) fail(`${from} holds version ${publication.version?.id}, not ${id}.`);
const pages = [];
for (const entry of publication.readingOrder) pages.push({ ...entry, data: await load(`${entry.url}page.json`) });

// The site's address for the latest text: the edition's url without its v<id>/.
const latestRoot = publication.url.replace(new RegExp(`v${id.replace(/\./g, '\\.')}/$`), '');

// ---- Thoth's rules, checked here so that a plan that Thoth would refuse never leaves this script ----------
const ENUMS = {
  workType: ['BOOK_CHAPTER', 'MONOGRAPH', 'EDITED_BOOK', 'TEXTBOOK', 'JOURNAL_ISSUE', 'BOOK_SET'],
  workStatus: ['FORTHCOMING', 'ACTIVE', 'WITHDRAWN', 'SUPERSEDED', 'POSTPONED_INDEFINITELY', 'CANCELLED'],
  contributionType: ['AUTHOR', 'EDITOR', 'TRANSLATOR', 'PHOTOGRAPHER', 'ILLUSTRATOR', 'MUSIC_EDITOR', 'FOREWORD_BY',
    'INTRODUCTION_BY', 'AFTERWORD_BY', 'PREFACE_BY', 'SOFTWARE_BY', 'RESEARCH_BY', 'CONTRIBUTIONS_BY', 'INDEXER'],
  publicationType: ['PAPERBACK', 'HARDBACK', 'PDF', 'HTML', 'XML', 'EPUB', 'MOBI', 'AZW3', 'DOCX', 'FICTION_BOOK', 'MP3', 'WAV'],
};
const problems = [];
const expect = (ok, message) => { if (!ok) problems.push(message); };
const isUrl = (u) => typeof u === 'string' && /^https?:\/\/[^/\s]+\.[^/\s]+/.test(u);
const work = { ...settings.work, ...(values.status ? { workStatus: values.status } : {}) };
const published = ['ACTIVE', 'WITHDRAWN', 'SUPERSEDED'].includes(work.workStatus);
expect(ENUMS.workType.includes(work.workType) && work.workType !== 'BOOK_CHAPTER', `thoth.json: work.workType ${work.workType} is not a type of book`);
expect(ENUMS.workStatus.includes(work.workStatus), `work status ${work.workStatus} is not one of ${ENUMS.workStatus.join(', ')}`);
expect(Number.isInteger(work.edition) && work.edition > 0, 'thoth.json: a book needs an edition, a whole number above 0');
expect(work.doi == null || /^https:\/\/doi\.org\/10\.\d{4,9}\/\S+$/.test(work.doi), `thoth.json: the DOI ${work.doi} must be written https://doi.org/10.…`);
expect(isUrl(work.landingPage), 'thoth.json: work.landingPage must be a web address');
expect(ENUMS.publicationType.includes(settings.publication.type), `thoth.json: publication type ${settings.publication.type} is not Thoth's`);
for (const [role, type] of Object.entries(settings.roles)) expect(type === null || ENUMS.contributionType.includes(type), `thoth.json: role ${role} maps to ${type}, which is not a Thoth contribution type`);
expect(!settings.abstracts.SHORT || settings.abstracts.SHORT.length < 350, 'thoth.json: Thoth wants a short abstract under 350 characters');
expect(!work.withdrawnDate, 'a withdrawn date is not planned for');
const withDoi = work.doi || settings.chapters.doiPattern || Object.keys(settings.chapters.dois || {}).length;
if (withDoi) problems.push('DOIs: Mattering Press is on Thoth\'s automatic Crossref deposit, which registers every DOI in Thoth within the hour, pointing at the work\'s landing page. Write DOIs only when the publisher has chosen them for good.');
if (published) problems.push(`work status ${work.workStatus}: once written, only Thoth's staff can delete the records or make them forthcoming again. Plan with FORTHCOMING until the publisher has seen the records.`);
const credits = pages.flatMap((p) => Object.keys(p.data.credits || {}));
for (const role of new Set(credits)) expect(role in settings.roles, `the pages credit a role, ${role}, that thoth.json's roles do not map`);

// ---- The plan ----------------------------------------------------------------------------------------------
// Each step is one mutation. A value { $ref: key } is the id that an earlier step returned, filled in when it runs.
const RETURNS = { createWork: 'workId', createTitle: 'titleId', createAbstract: 'abstractId', createLanguage: 'languageId',
  createContributor: 'contributorId', createContribution: 'contributionId', createPublication: 'publicationId',
  createLocation: 'locationId', createWorkRelation: 'workRelationId' };
const INPUT = { createWork: 'NewWork', createTitle: 'NewTitle', createAbstract: 'NewAbstract', createLanguage: 'NewLanguage',
  createContributor: 'NewContributor', createContribution: 'NewContribution', createPublication: 'NewPublication',
  createLocation: 'NewLocation', createWorkRelation: 'NewWorkRelation' };
const MARKUP = new Set(['createTitle', 'createAbstract']);
const steps = [];
const step = (key, mutation, data, note) => { steps.push({ key, mutation, data, ...(MARKUP.has(mutation) ? { markupFormat: 'PLAIN_TEXT' } : {}), note }); return { $ref: key }; };
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined));

const nameKey = (n) => n.literal ?? `${n.family}, ${n.given}`;
const names = (n) => n.literal ? { lastName: n.literal, fullName: n.literal } : { firstName: n.given, lastName: n.family, fullName: `${n.given} ${n.family}` };
const known = settings.contributors || {};
const people = new Map();
function contributor(n) {
  const key = nameKey(n);
  if (!people.has(key)) {
    const k = known[key] || {};
    people.set(key, k.contributorId
      ? { id: k.contributorId, existing: true }
      : { id: step(`contributor:${key}`, 'createContributor', clean({ ...names(n), orcid: k.orcid, website: k.website }), `${key}, new contributor`), existing: false });
  }
  return people.get(key).id;
}
function contributions(workRef, workKey, credit) {
  let ordinal = 0;
  for (const [role, list] of Object.entries(credit)) {
    const type = settings.roles[role];
    if (!type) continue;
    for (const n of list) {
      ordinal += 1;
      step(`contribution:${workKey}:${role}:${nameKey(n)}`, 'createContribution', { workId: workRef, contributorId: contributor(n),
        contributionType: type, mainContribution: role === 'author', ...names(n), contributionOrdinal: ordinal }, `${nameKey(n)}, ${type}`);
    }
  }
}
const title = (workRef, key, t, subtitle) => step(`title:${key}`, 'createTitle', clean({ workId: workRef, localeCode: settings.localeCode,
  fullTitle: subtitle ? `${t}: ${subtitle}` : t, title: t, subtitle, canonical: true }), t);
// Thoth's titles: "Hear Here: Spatial Practices" is a title and subtitle; the home page's subtitle is its author.
const [bookTitle, bookSubtitle] = publication.title.includes(': ') ? publication.title.split(/: (.*)/s) : [publication.title, null];

const publicationDate = version.date;
const book = step('work:book', 'createWork', clean({ workType: work.workType, workStatus: work.workStatus, reference: work.reference,
  edition: work.edition, imprintId: settings.imprintId, doi: work.doi, publicationDate, place: work.place, license: work.license,
  copyrightHolder: work.copyrightHolder, landingPage: work.landingPage }), `the book, ${work.workStatus}`);
title(book, 'book', bookTitle, bookSubtitle);
for (const [type, content] of Object.entries(settings.abstracts)) if (content) step(`abstract:book:${type}`, 'createAbstract',
  { workId: book, content, localeCode: settings.localeCode, abstractType: type, canonical: true }, `${type.toLowerCase()} abstract`);
step('language:book', 'createLanguage', { workId: book, languageCode: settings.languageCode, languageRelation: 'ORIGINAL' }, 'English, original');
contributions(book, 'book', { author: publication.authors });

const html = step('publication:book', 'createPublication', clean({ publicationType: settings.publication.type, workId: book, isbn: settings.publication.isbn }), `${settings.publication.type} publication`);
step('location:latest', 'createLocation', { publicationId: html, landingPage: latestRoot, fullTextUrl: latestRoot, locationPlatform: 'PUBLISHER_WEBSITE', canonical: true }, 'the latest text, canonical');
step(`location:v${id}`, 'createLocation', { publicationId: html, landingPage: publication.url, fullTextUrl: publication.url, locationPlatform: 'OTHER', canonical: false }, `${version.label}`);

const include = new Set(settings.chapters.include), exclude = new Set(settings.chapters.exclude);
const chapters = pages.filter((p) => p.part === 'body' && p.id !== 'README.md' && !exclude.has(p.id)
  && (include.has(p.id) || (p.data.credits?.author?.length && p.data.paragraphs?.length)));
const skipped = pages.filter((p) => !chapters.includes(p));
chapters.forEach((p, i) => {
  const key = p.id;
  const doi = settings.chapters.dois?.[p.id] ?? (settings.chapters.doiPattern && work.doi
    ? settings.chapters.doiPattern.replace('{book}', work.doi).replace('{page}', p.id.replace(/^essays\//, '').replace(/\.md$/, '').replace(/[^\w-]+/g, '-')) : null);
  expect(doi == null || /^https:\/\/doi\.org\/10\.\d{4,9}\/\S+$/.test(doi), `the DOI of ${p.id}, ${doi}, must be written https://doi.org/10.…`);
  const chapter = step(`work:${key}`, 'createWork', clean({ workType: 'BOOK_CHAPTER', workStatus: work.workStatus, reference: `${work.reference}:${p.id}`,
    doi, imprintId: settings.imprintId, publicationDate, license: work.license, landingPage: latestRoot + p.url }), `chapter ${i + 1}, ${p.data.title}`);
  title(chapter, key, p.data.title, p.data.subtitle);
  contributions(chapter, key, p.data.credits);
  step(`relation:${key}`, 'createWorkRelation', { relatorWorkId: book, relatedWorkId: chapter, relationType: 'HAS_CHILD', relationOrdinal: i + 1 },
    'the book HAS_CHILD the chapter (Thoth adds IS_CHILD_OF)');
});

// ---- GraphQL --------------------------------------------------------------------------------------------
const graphql = (s) => {
  const vars = MARKUP.has(s.mutation) ? `($data: ${INPUT[s.mutation]}!, $markupFormat: MarkupFormat)` : `($data: ${INPUT[s.mutation]}!)`;
  const args = MARKUP.has(s.mutation) ? 'markupFormat: $markupFormat, data: $data' : 'data: $data';
  return `mutation${vars} { ${s.mutation}(${args}) { ${RETURNS[s.mutation]} } }`;
};
const variables = (s, ids) => {
  const fill = (v) => (v && typeof v === 'object' && '$ref' in v) ? (ids ? ids[v.$ref] : `<${v.$ref}>`) : v;
  return { data: Object.fromEntries(Object.entries(s.data).map(([k, v]) => [k, fill(v)])), ...(s.markupFormat ? { markupFormat: s.markupFormat } : {}) };
};
// Undo: deleting a work removes its titles, abstracts, languages, contributions, publications, locations and
// relations with it; contributors stand alone. Thoth lets this happen only while the works are not published.
const undo = (ids) => [
  ...steps.filter((s) => s.mutation === 'createWork').reverse().map((s) => ({ key: s.key, query: 'mutation($id: Uuid!) { deleteWork(workId: $id) { workId } }', id: ids?.[s.key] ?? `<${s.key}>` })),
  ...steps.filter((s) => s.mutation === 'createContributor').map((s) => ({ key: s.key, query: 'mutation($id: Uuid!) { deleteContributor(contributorId: $id) { contributorId } }', id: ids?.[s.key] ?? `<${s.key}>` })),
];

const out = resolve(values.out || join(REPO_ROOT, '_thoth', `v${id}`));
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'plan.json'), JSON.stringify({ version: version.id, from, status: work.workStatus, steps }, null, 2) + '\n');
writeFileSync(join(out, 'mutations.graphql'), steps.map((s, i) =>
  `# ${i + 1}. ${s.key}: ${s.note}\n${graphql(s)}\n# variables: ${JSON.stringify(variables(s))}\n`).join('\n'));
writeFileSync(join(out, 'undo.graphql'), `# Run in this order to remove what the plan created, while its works are still forthcoming.\n\n` +
  undo().map((u) => `# ${u.key}\n${u.query}\n# variables: {"id": "${u.id}"}\n`).join('\n'));

const count = (m) => steps.filter((s) => s.mutation === m).length;
console.log(`Thoth plan for ${version.label} (${version.date}), read from ${from}
  the book: ${publication.title}, ${work.workType}, edition ${work.edition}, ${work.workStatus}, DOI ${work.doi ?? 'none yet'}
  ${chapters.length} chapters, ${count('createContributor')} new contributors, ${count('createContribution')} contributions, ${steps.length} mutations in all
  locations: ${latestRoot} (canonical) and ${publication.url}
  not chapters: ${skipped.map((p) => p.id).join(', ')}
  written to ${out}: plan.json, mutations.graphql, undo.graphql`);

// ---- Reading Thoth (allowed at any time: it changes nothing) ---------------------------------------------
async function ask(endpoint, query, variables, token) {
  const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ query, variables }) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.errors) throw new Error(`${res.status} ${JSON.stringify(body.errors ?? body)}`);
  return body.data;
}
if (values.check) {
  const endpoint = values.endpoint || PUBLIC_API;
  console.log(`\nChecking ${endpoint}, reading only:`);
  if (work.doi) {
    const found = await ask(endpoint, 'query($doi: Doi!) { workByDoi(doi: $doi) { workId fullTitle } }', { doi: work.doi }).catch(() => null);
    console.log(found?.workByDoi ? `  the DOI is already used, by ${found.workByDoi.fullTitle} (${found.workByDoi.workId})` : '  the DOI is not in Thoth yet');
  }
  const imprint = await ask(endpoint, 'query($id: Uuid!) { imprint(imprintId: $id) { imprintName publisher { publisherName } } }', { id: settings.imprintId });
  console.log(`  imprint: ${imprint.imprint.imprintName} (${imprint.imprint.publisher.publisherName})`);
  for (const [key, p] of people) {
    if (p.existing) continue;
    const planned = steps.find((s) => s.key === `contributor:${key}`);
    const found = await ask(endpoint, 'query($f: String!) { contributors(filter: $f, limit: 50) { contributorId fullName orcid } }', { f: planned.data.lastName });
    const same = found.contributors.filter((c) => c.fullName.trim().toLowerCase() === planned.data.fullName.toLowerCase());
    if (same.length) console.log(`  ${key}: Thoth already has ${same.map((c) => `${c.fullName} ${c.contributorId}${c.orcid ? ` ${c.orcid}` : ''}`).join('; ')}; if it is the same person, add the contributorId to thoth.json`);
  }
  console.log('  done');
}

// ---- Writing to Thoth (only with --run, an endpoint and a token, and only when the publisher has said so) --
if (values.run) {
  if (problems.length) fail(`Not running: the plan has problems.\n${problems.map((p) => `  ${p}`).join('\n')}`);
  if (!values.endpoint) fail('Not running: give the API to write to with --endpoint. There is no default.');
  if (/\/\/api\.thoth\.pub\b/.test(values.endpoint) && !values.production) fail("Not running: that is Thoth's production API, where every record is public at once. Add --production only when the publisher has said so.");
  const token = process.env.THOTH_TOKEN;
  if (!token) fail('Not running: put the token for that API in THOTH_TOKEN.');
  const ids = {};
  const log = join(out, 'created.json');
  for (const [i, s] of steps.entries()) {
    try {
      const data = await ask(values.endpoint, graphql(s), variables(s, ids), token);
      ids[s.key] = data[s.mutation][RETURNS[s.mutation]];
      writeFileSync(log, JSON.stringify({ endpoint: values.endpoint, ids, undo: undo(ids) }, null, 2) + '\n');
      console.log(`  ${i + 1}/${steps.length} ${s.key}`);
    } catch (e) {
      fail(`Stopped at step ${i + 1}, ${s.key}: ${e.message}\nWhat was created so far, and how to remove it, is in ${log}.`);
    }
  }
  console.log(`Done. The ids are in ${log}.`);
} else if (problems.length) {
  console.log(`\nTo settle before running:\n${problems.map((p) => `  ${p}`).join('\n')}`);
}

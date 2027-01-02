# Requirements

Derived from the
[prototype](https://claude.ai/public/artifacts/4374a464-6647-49d7-9140-050f767c3d3a),
which is the functional specification for v1: the site must reproduce its
behaviour with content coming from the database instead of from hardcoded
objects. Its data is illustrative placeholder — what it specifies is behaviour
and appearance, never content. Where it and this catalogue disagree, the
requirement wins; see [Open against the prototype](#open-against-the-prototype).

`MUST` is required for v1. `SHOULD` is expected but may slip a phase.
`WON'T` is explicitly out of scope, recorded so it is not rediscovered later.

## Functional — localization

| ID | Requirement |
| --- | --- |
| FR-29 | The site MUST be available in `en-US` and `pt-BR`. |
| FR-30 | A visitor who expresses no preference MUST get the language their browser asks for, negotiated from `Accept-Language`. |
| FR-31 | An unsupported browser language MUST fall back to `en-US`. |
| FR-32 | Every page MUST be addressable per locale — `/en-US/projetos`, `/pt-BR/projetos`. |
| FR-33 | A language switcher MUST persist the choice across visits, and that choice MUST outrank the browser's language. |
| FR-34 | A field with no translation in the requested locale MUST render its `en-US` value, never an empty space. |
| FR-35 | Proper nouns — skill names, organizations, platforms — MUST NOT be translated. |
| FR-36 | `slug` MUST be identical across locales; a project has one canonical address. |

## Functional — home page

### Hero

| ID | Requirement |
| --- | --- |
| FR-01 | MUST display a headline with one emphasized fragment, from static content. |
| FR-02 | MUST display an availability badge whose text reflects a boolean, not free text. |
| FR-03 | SHOULD render an interactive particle field that reacts to pointer position and settles back to rest. |
| FR-04 | The field MUST stop animating when the component unmounts. |
| FR-47 | SHOULD open with a cartoon 3D head of the author spinning in the middle, the logos of the most used skills circling it, and the words of the headline flying into place. The head winks once. The opening MUST play at most once per browser session, and scrolling, pressing or typing MUST finish it. |
| FR-48 | The headline MUST be in the HTML and MUST NOT wait more than 2.5 seconds for the head once the script runs. It MUST show without the script, the skills, WebGL or the head. While the head loads, an animation MUST hold its place. |
| FR-49 | After the opening the logos SHOULD keep turning slowly around the head. The motion MUST stop off screen and MUST NOT happen under `prefers-reduced-motion`. |

### Projects section

| ID | Requirement |
| --- | --- |
| FR-05 | MUST list featured, published projects ordered by `sort_order`, then `started_on` descending, up to the limit the author set (FR-50). |
| FR-06 | Each card MUST show title, a one-line summary, category, tags and a progress bar reflecting `progress_percent`. The summary is the opening paragraph of `description`, not a column of its own. A tag named after a skill SHOULD show that skill's logo. A project with `image_urls` MUST show the first in place of its SVG. The second replaces it while the pointer is over it or the card has keyboard focus, and on a touch screen while the card is at the center. The project page MUST show all of them in a gallery. |
| FR-07 | The progress bar MUST animate once, when the card enters the viewport. |
| FR-08 | A card MUST open a detail view showing description, tags and applied skills, each skill with its logo when it has one. |
| FR-09 | A card MUST link to `repo_url` when present, and omit the control when absent. |
| FR-10 | MUST link to the project list in the current locale. |

### Timeline

| ID | Requirement |
| --- | --- |
| FR-11 | MUST list published timeline entries ordered by `started_on` descending. |
| FR-12 | Each entry MUST show its `kind`, its period in months and years, title, organization and skills, and MUST offer its `description` and `credential_url` in a dialog. |
| FR-13 | An entry with no `ended_on` MUST render as ongoing, worded per `kind` and per locale — "atual" / "present" for professional and academic, "não expira" / "no expiry" for certification. |
| FR-14 | MUST render published entries a page at a time, in pages of the size the author set (FR-50), revealing the next page on demand until none remain. |
| FR-15 | SHOULD fill a vertical spine proportionally to scroll position and highlight the entries already passed. |

### Skills

| ID | Requirement |
| --- | --- |
| FR-16 | MUST render every skill that published content uses, and MUST let a visitor filter them by category. |
| FR-17 | Selecting a skill MUST open a view listing everywhere it was used, with the usage note for each. |
| FR-18 | Usage MUST span both projects and timeline entries. |
| FR-19 | MUST be operable by pointer and by touch. |
| FR-20 | SHOULD render as orbits. The more published projects and timeline entries use a skill, the closer to the center it is; skills with the same count share a ring. A phone MAY merge neighbouring counts into fewer rings, so the logos stay large. A skill SHOULD stand out more the closer it is. Its logo MUST be shown when it has one, and its name otherwise. The motion MUST wait while a skill is hovered or has keyboard focus. |
| FR-45 | MUST offer the same skills as a list with their names, grouped by category, next to the orbit. A visitor MUST be able to search by name in both; case, accents and punctuation do not matter. |
| FR-46 | A skill SHOULD show the skills that go with it, such as JUnit for Java. The author chooses them, and a relation holds in both directions. |

### Stat band and footer

| ID | Requirement |
| --- | --- |
| FR-21 | MUST display the stat figures, animating once on first view. Commit and pull-request counts come from a `DeveloperStatsProvider`; the rest are counted from the calendar of Brasília, not of the server. |
| FR-22 | MUST NOT present a figure it cannot vouch for. A figure with no source MUST render as an explicit placeholder, never as a stand-in number, and the band MUST account for it in the visitor's language. |
| FR-23 | MUST list published social links ordered by `sort_order`, rendering `icon_svg` inline. |
| FR-24 | Each social link MUST have an accessible name derived from `platform`. |

## Functional — subpages

| ID | Requirement |
| --- | --- |
| FR-25 | `/[locale]/projetos` MUST list every published project. |
| FR-26 | `/[locale]/projetos/[slug]` MUST render a single project as a shareable page. |
| FR-27 | An unknown or unpublished slug MUST return 404. |
| FR-28 | Unpublished content MUST NOT be reachable by any public route. |

## Functional — content API and MCP

| ID | Requirement |
| --- | --- |
| FR-37 | Published content MUST be readable at `/api/v1` with no credential. |
| FR-38 | Creating, editing, publishing, unpublishing and deleting content MUST require the author's authorization, over HTTP and MCP alike. |
| FR-39 | Only one GitHub account, matched by its numeric id, MUST be able to authorize a client. |
| FR-40 | New projects, timeline entries and social links MUST start unpublished. |
| FR-41 | Deleting MUST be permanent, separate from unpublishing, and confirmed by naming the item. |
| FR-42 | A write MUST be visible to the next public read. |
| FR-43 | The public skill list MUST contain only skills that published content uses. |
| FR-44 | Each section that reads the API MUST have a loading, an error and an empty state; the error MUST offer a retry, and one section's failure MUST NOT affect another. |
| FR-50 | The author MUST be able to set how many featured projects the home page shows and how many entries a timeline page has, from 1 to 50 each, over HTTP and MCP. Until then they are 3 and 4. |

## Non-functional

| ID | Requirement |
| --- | --- |
| NFR-01 | Page shells and static copy MUST be statically generated. Persisted content MUST be read from the public API, whose server cache lasts at most one hour and expires immediately when a write affects it. |
| NFR-02 | The browser MUST read persisted content through `/api/v1`. No Client Component may import the database package. |
| NFR-03 | The database driver, the connection string and any provider credential MUST NOT appear in the client bundle. |
| NFR-04 | Layout MUST work at 380 px, 760 px and desktop widths. |
| NFR-05 | Modals MUST close on `Escape` and return focus to the trigger. |
| NFR-06 | Lighthouse accessibility score MUST be ≥ 95. |
| NFR-07 | `icon_svg` MUST be sanitized before storage; script and event-handler attributes are rejected. |
| NFR-08 | Domain invariants MUST be enforced in the domain layer, with database constraints as a second line of defense. |
| NFR-09 | `packages/core` MUST have no runtime dependencies. |
| NFR-10 | Localized text MUST be length-validated in the domain layer, with a database `CHECK` as second line of defense. `jsonb` has no inherent limit. |
| NFR-11 | An unknown locale key MUST be rejected on write, not stored as content nobody can reach. |
| NFR-12 | The locale redirect on `/` MUST NOT be cached across visitors. |
| NFR-13 | Client Components MUST receive resolved strings, never `LocalizedText` or raw `jsonb`. |
| NFR-14 | `Accept-Language` MUST be read to pick a language and not stored. |
| NFR-15 | Writing MUST be denied when the author's account id or any authentication secret is missing. Public reads MUST keep working. |
| NFR-16 | An access token MUST expire within 15 minutes, and access MUST be revocable without a deployment. |
| NFR-17 | A skeleton MUST reserve the size of the content it stands for and MUST respect `prefers-reduced-motion`. |

## Out of scope for v1

| ID | Item | Why |
| --- | --- | --- |
| WN-01 | Telemetry endpoints | Deferred to Phase 6 — needs its own design pass |
| WN-02 | Admin screen | Content is managed through the API and the MCP server (FR-37 to FR-43). A screen of its own is not planned. |
| WN-03 | ~~Live GitHub statistics~~ | **Brought into scope in #4.** Commit and pull-request counts are read through a port, and no stand-in when no account is configured or GitHub is unreachable: the figure renders as a placeholder instead, so the site never claims a number it did not read. The coffee figure is not read from anywhere either: it is two cups for every day of the year so far, which is a claim about a habit that a visitor can check against the date. With the counts live, nothing on the band is unaccounted for and its note is not rendered at all. |
| WN-04 | Contact form | The footer links to e-mail |
| WN-05 | ~~Authentication~~ | **Brought into scope in #34** for writing only. Visitors never sign in. |
| WN-06 | A third locale | Two are enough to prove the model; adding one is a key and a route segment |

## Open against the prototype

The prototype is the functional specification, so anything it does that no
requirement above names is a gap in this catalogue, not permission to drop the
behaviour. Recorded as questions, deliberately not written as `MUST` rows —
each needs a decision before it earns an ID.

| # | What the prototype does | Question |
| --- | --- | --- |
| OQ-01 | A fixed nav carrying a mark and a section index (`01 / 06`) that tracks the scrolled section. | Does it ship in v1, and does the index survive sections being added or removed? **Answered in #3:** ships. The index derives its position and its total from a section registry, so it cannot disagree with the page, and it renders nothing while the registry is empty. **Revised in #4:** the mark is the author's name in the headline's italic serif, beside the site's cloud drawn small. The prototype's `DN` needed a legend nobody is given, and the dot beside it was a bullet standing in for a mark. |
| OQ-02 | A scroll progress bar pinned to the top of the viewport. | Ships, or dropped as decoration? **Answered in #3:** ships, `aria-hidden`, scaled rather than resized. |
| OQ-03 | A marquee strip below the hero, translated by scroll position rather than autoplaying, carrying four fixed phrases. | Ships? If so, its copy is static content and needs a `pt-BR` translation. **Answered in #3:** ships, copy in `content/`, and it honours `prefers-reduced-motion`. **Revised in #4:** the phrases are gone and the band draws a parallax sky instead. They named four technologies that the skills section already renders from the database, at length — the same claim in a worse form, and copy to keep in two languages. Drawn clouds carry no claim and no translation, so the band is now wholly decorative and `aria-hidden`. The scroll-driven motion and the reduced-motion rule are unchanged. |
| OQ-04 | A closing CTA section — headline plus a call to action — which is also what physically contains the social links of FR-23. | FR-23 and FR-24 specify the links but nothing specifies the section around them. Its copy needs a home in `content/` and a `pt-BR` translation. **Answered in #5:** ships. The copy is the prototype's — `Vamos construir algo bem feito.` and `Iniciar conversa` — authored in `content/`, with the `en-US` translation new. It does **not** contain the links: they are a sibling `<footer>`, because a `<footer>` nested in a `<section>` is not the page's `contentinfo` landmark. The button's destination is the published `mailto:` row rather than copy, so the prototype's dead `href="#"` becomes a link that changes when the row does — and is omitted entirely when no e-mail link is published. |
| OQ-05 | Each project card and project detail page carries a bespoke decorative SVG. | No column holds it and it cannot be derived from `category`. Presentation keyed by `slug`, or a new column? See the extension points in [domain/data-model.md](domain/data-model.md#extension-points). **Answered in #6:** a column, `projects.visual_svg`, sanitized by the same `IconSvg` value object `social_links.icon_svg` uses — see sprint-01.md U-5. **Revised in #46:** `projects.image_urls` holds screenshots and takes its place; the SVG remains for projects without one. |
| OQ-06 | The card eyebrow embeds an ordinal — `01 — agendamento`. | FR-06 renders `projects.category` there. Is the ordinal derived from `sort_order` at render time, or genuinely part of the category text? Storing it duplicates the ordering in translatable copy. **Answered in #6:** derived at render time from list position — see sprint-01.md U-6. |
| OQ-08 | FR-14 showed featured entries and revealed the rest behind one control, and nothing rendered `timeline_entries.description`. | The toggle was designed against a prototype with five hardcoded entries, where "featured" was a hand-picked short list; a trajectory that grows needs a control whose cost is bounded by a page rather than by how many rows carry a flag. **Answered in #7:** four entries at a time behind "show more", and the description opens in a dialog rather than sitting in a card — see sprint-01.md U-8. `is_featured` keeps its column and loses its only reader. |
| OQ-07 | The availability badge (FR-02) is fixed text. | FR-02 requires it to reflect a boolean. Where does that boolean live — a `content/` constant, or something else? **Answered in #4:** a `content/` constant, `AVAILABLE_FOR_WORK`, outside the locale folders. Both phrases exist in both locales at all times. |

Two places where the prototype is wrong and the requirement stands:

- **Ordering.** The prototype renders the timeline oldest-first. FR-11 requires
  `started_on` descending and is correct: the most recent experience comes
  first. The prototype's alternating layout assumes the old order and is
  re-derived, not copied — and its expand control is gone entirely, replaced by
  the pagination FR-14 now specifies.
- **Animation lifetime.** Neither canvas in the prototype cancels its
  `requestAnimationFrame` loop. FR-04 exists to correct that.

One place where the prototype looked like it answered a requirement and did
not: its stat band carries the `pt-BR` copy FR-22 asks for, but the copy says
the figures are illustrative, and the numbers under it were roughly double the
author's real ones. FR-22 was rewritten in #4 to forbid the stand-in rather
than to label it, so the prototype's line is not the copy that ships.

## Traceability

Every requirement is delivered by a phase in [roadmap.md](roadmap.md):

| Requirements | Phase |
| --- | --- |
| Schema, seed, repositories behind FR-05…FR-28; FR-34, FR-35, NFR-10, NFR-11 | 1 |
| Use cases behind FR-05…FR-28; FR-31, FR-34, NFR-08, NFR-09 | 2 |
| FR-01…FR-24, FR-29…FR-33, FR-36, FR-47…FR-49, NFR-01…NFR-06, NFR-12…NFR-14 | 3 |
| FR-25…FR-28 | 4 |
| NFR-01 verified in production | 5 |
| WN-01 | 6 |
| FR-37…FR-44, FR-50, NFR-15…NFR-17 | 7 |

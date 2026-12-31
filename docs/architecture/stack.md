# Stack

| Layer | Choice | Version |
| --- | --- | --- |
| Framework | Next.js, App Router | 15 |
| UI | React | 19 |
| Language | TypeScript, `strict` | 5.6 |
| Database | PostgreSQL | 16+ |
| Package manager | pnpm workspaces | 9 |
| Hosting | Vercel | — |

One Next.js project serves the pages and the public endpoints. See
[monorepo.md](monorepo.md) for the workspace layout.

## Why Next.js

Next.js is a React framework, not an alternative to React: components are
ordinary React. What it adds is what this project needs:

| Need | Provided by |
| --- | --- |
| Routes `/en-US`, `/pt-BR/projetos` | File-system routing with a `[locale]` segment |
| Detecting the visitor's language | Middleware, before the page renders |
| Content API, MCP endpoint and sign-in | Route Handlers under `src/app/api/` |
| Checking that a project exists before answering 200 | Server Components |
| Deploy | First-party on Vercel, no configuration |

**One read path.** The site, MCP clients and other projects read the same public
API. Until sprint 3 pages queried the database in Server Components and one
Server Action paged the timeline. Changed in #34: content is now edited while the
site is running, and a single path is easier to reason about than three. The
cost is that the initial HTML no longer carries persisted content.

Plain React (Vite) would leave routing, server rendering and the HTTP surface to
assemble by hand — and the endpoints would need a separate server, which is the
deployment we deliberately removed.

## Server and Client Components

App Router components are **Server Components by default**. They run only on the
server, may query the database directly, and ship no JavaScript to the browser.
A component needs the `'use client'` directive to use state, effects, event
handlers, or any browser API.

This split decides the component tree, so it is settled here rather than
per-component:

| Section | Kind | Why |
| --- | --- | --- |
| Page shells (`page.tsx`, `layout.tsx`) | Server | Static copy for the locale. The project page also checks its slug, so an unknown one is a real 404 |
| Language switcher | Client | Writes the cookie, navigates to the other prefix |
| Projects, timeline, stat band, footer links, project detail | **Client** | Fetch from `/api/v1`; own their loading, error and empty states |
| Hero canvas field | **Client** | `requestAnimationFrame`, pointer tracking |
| Hero opening | **Client** | `requestAnimationFrame` moves the head, the logos and the words. The words themselves come from the server |
| Skills orbit | **Client** | `requestAnimationFrame` moves the logos; each is a real `<button>`, so it needs no hit testing and works by keyboard |
| Skill and project modals | **Client** | Open/close state |
| Scroll progress, timeline spine fill, stat band parallax | **Client** | Scroll listeners |

The rule that follows: **a section fetches through `src/lib/api/`, never with a
`fetch` of its own.** That module owns the URLs, the response types and the
error handling. A Client Component receives `string`, never a `LocalizedText` or
raw `jsonb` (NFR-13).

### The hero's 3D head

`three` draws one thing, the author's head, so it stays out of the page's
initial JavaScript: `lib/opening/head-scene.ts` is the only module that imports
it, and it is loaded with `import()` after the page is shown. The rest of the
opening is CSS transforms, whose values are pure functions of time in
`lib/opening/timeline.ts`.

The model is `public/models/head.glb.gz`. It is stored compressed and unpacked in
the browser, which makes it 1.5 MB instead of 3.4 MB on any host. A browser that
cannot unpack it or has no WebGL shows the hero without the head.

An inline script marks the hero before the first paint. Without it, the headline
would show, vanish and fly in. If nothing takes the opening over within five
seconds, the stylesheet shows the headline.

## Localization and routing

Locales are `en-US` and `pt-BR`. Every page lives under a `[locale]` segment:

```
src/app/[locale]/page.tsx              /en-US          /pt-BR
src/app/[locale]/projetos/page.tsx     /en-US/projetos /pt-BR/projetos
src/app/[locale]/projetos/[slug]/page.tsx
```

`generateStaticParams` returns both locales, so each page is built once per
language and stays static (NFR-01).

### Choosing the locale

The default is **the visitor's browser language**, not a fixed one. Resolution
order, highest priority first:

| # | Source | Why it wins |
| --- | --- | --- |
| 1 | The URL's `[locale]` segment | An explicit address, and what a shared link carries |
| 2 | A `locale` cookie | The visitor used the language switcher; that choice must outlast one page |
| 3 | `Accept-Language` | The browser's stated preference |
| 4 | `en-US` | Fallback when the header names no supported language |

Only a request to `/` needs resolving — `proxy.ts` negotiates
`Accept-Language` against the supported list and redirects to the matching
prefix. Requests that already carry a locale pass straight through to the static
page.

Two consequences worth stating:

- **The redirect must not be cached across visitors.** A cached `/` → `/en-US`
  would send every later visitor to English regardless of their browser.
  The redirect is per-request; only the destination pages are static.
- **The switcher writes a cookie.** Without it, a Brazilian visitor who picks
  Portuguese is sent back to `/en-US` on the next visit to `/`, and the
  switcher appears broken.

`Accept-Language` is a hint, never an identity. It is read to pick a language
and not stored.

### Two different meanings of "default"

They are easy to conflate and mean different things:

- **Default UI language** — what a visitor gets when they express no preference.
  That is their browser's language.
- **Fallback locale** — what is rendered when a specific field has no
  translation in the requested language. That is always `en-US`, guaranteed by
  the `is_localized` constraint in
  [../domain/data-model.md](../domain/data-model.md).

So a Brazilian visitor sees a Portuguese page with English text in any field
that has not been translated yet — not a missing section, and not an English
page. `en-US` is the language every field is required to carry; `pt-BR` is the
one that may lag behind.

## Data access

Route Handlers call use cases, wired in the composition root under `src/lib/`.
The browser calls the Route Handlers. Server code never calls the site's own HTTP
API: the MCP tools and the project page's slug check use the same composition
root directly.

`@portfolio/db` must never be imported from a Client Component. Doing so leaks a
database driver and connection string into the browser bundle.

## Rendering and caching strategy

Page shells are static. Content is cached on the server, below the Route
Handlers, with `unstable_cache` and one tag per resource:

- A cached read lives for at most an hour, which covers a row edited by SQL.
- A write calls `revalidateTag(tag, { expire: 0 })`, so the next read waits for
  fresh data instead of receiving a stale copy.
- Responses tell browsers and CDNs to revalidate. A copy held outside the
  server cannot be expired by a write.

`unstable_cache` is used because its successor, `use cache`, needs the
`cacheComponents` flag, which this project has not adopted.

## TypeScript

`strict`, plus `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes` (see
`tsconfig.base.json`). Nullable database columns map to `T | null` in the domain
— the type system carries the same information the schema does.

## Not chosen

| Rejected | Why |
| --- | --- |
| Vite + React SPA | No server rendering, no endpoints without a second deployment |
| A separate API service | Removed — see [monorepo.md](monorepo.md) |
| An ORM | Six tables and hand-written SQL in `packages/db` is less machinery than a schema DSL. Revisit if the table count grows. |
| A CSS framework | The prototype's design is already written in plain CSS with custom properties. Porting it is a copy, not a rewrite. |

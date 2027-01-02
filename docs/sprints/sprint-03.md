# Sprint 3 — Content API, MCP server and a site that reads through it

Derived from [requirements.md](../requirements.md),
[architecture/clean-architecture.md](../architecture/clean-architecture.md),
[architecture/monorepo.md](../architecture/monorepo.md) and
[sprint-02.md](sprint-02.md), whose deployed URL this sprint needs.

## Sprint Objective

The author publishes, edits and removes content from an MCP client or over
HTTP, without SQL and without copying a key to each machine. The site reads the
same public API as everyone else, and each section shows a skeleton while its
data arrives.

## Decisions

| # | Decision | Consequence |
| --- | --- | --- |
| D-1 | Reading published content needs no authentication. | Any visitor or client can call the public `GET` endpoints. |
| D-2 | Writing requires OAuth, signed in through GitHub. | One account is allowed, matched by its numeric GitHub id. A login name can be renamed and claimed by someone else. |
| D-3 | The browser fetches every persisted section from `/api/v1`. | Replaces NFR-01 and NFR-02, and rule 2 of `monorepo.md` § "The HTTP surface". |
| D-4 | The layers stay as they are. | Route handlers and MCP tools call the same use cases. MCP does not call the site's own HTTP API. |
| D-5 | New content starts as a draft. Unpublishing and deleting are separate operations. | Deleting is permanent and must be confirmed by the author. |

**Cost accepted with D-3.** The initial HTML no longer contains the projects,
timeline, figures or links. A crawler that does not run JavaScript will not see
them, and each section appears one request later than it does today. Static
generation and server streaming were considered; a single read path for the
site, MCP clients and other projects was preferred.

**What stays on the server.** Static copy from `content/`, the page shell, the
locale redirect, and two checks on the project page: whether the slug exists, so
FR-27 still returns a real 404, and the title and description used by link
previews.

## Current state

- The site has one Server Action, `loadMoreTimeline`. Every other read is a
  Server Component calling a provider in `apps/web/src/lib/`.
- `SocialLinkRepository` has `save` and `delete`. `ProjectRepository` and
  `TimelineRepository` only read.
- `Skill` has a table and seed rows, but no entity, port or repository.
- `Skeleton` currently means "this value is absent", not "this is loading".

## API surface

Public, no credential:

| Method and path | Returns |
| --- | --- |
| `GET /api/v1/projects?locale=&featured=` | Published projects |
| `GET /api/v1/projects/{slug}?locale=` | One published project with its skills, or 404 |
| `GET /api/v1/timeline?locale=&limit=&offset=` | One page and the total. Without `limit`, the page size the author set. |
| `GET /api/v1/skills` | Skills used by published content |
| `GET /api/v1/social-links` | Published links |
| `GET /api/v1/stats` | Stat figures; `null` where one is unavailable (FR-22) |

Authenticated, under `/api/v1/admin`, for `projects`, `timeline`, `skills` and
`social-links`:

| Method and path | Scope |
| --- | --- |
| `GET /{resource}` and `GET /{resource}/{id}` — drafts included, every locale | `content:read` |
| `POST /{resource}` | `content:write` |
| `PATCH /{resource}/{id}` — an absent field is unchanged, `null` clears it | `content:write` |
| `DELETE /{resource}/{id}?confirm=` — the item's slug, name, platform or `en-US` title | `content:delete` |

`GET` and `PATCH /settings` read and edit the settings of the site (FR-50), with
the same scopes.

Publishing is a `PATCH` of `isPublished`. Skills have no draft state, because
their table has no `is_published` column. The admin prefix keeps cached public
responses apart from responses that contain drafts.

Errors share one shape, `{ "error": { "code", "message", "field" } }`:

| Status | When |
| --- | --- |
| 400 | The request cannot be parsed |
| 401 / 403 | No valid token / wrong account or missing scope |
| 404 | The resource does not exist or is not published |
| 409 | Duplicate slug, or deleting a skill still in use |
| 422 | A domain invariant rejected the value |

## Sprint Tasks

Each task is one issue. Tasks 1 and 2 have a pull request each; tasks 3 to 7
share one, at the author's request.

### 1. Requirements and architecture

- **Description:** Rewrite NFR-01 and NFR-02. Bring WN-02 (as an API and MCP
  server, not a screen) and WN-05 into scope. Add requirements for writing,
  authentication, loading and error states. Update `monorepo.md`, `stack.md`,
  `clean-architecture.md`, `testing.md`, `roadmap.md` and `CLAUDE.md`.
- **Acceptance criteria:**
  - No document still forbids a content endpoint or requires static content.
  - The endpoints, scopes and error shape above are specified in `docs/`.

### 2. Write side of the core and database

- **Description:** Add the `Skill` entity and repository, write operations for
  projects and timeline entries, and create, update and delete use cases for the four resources. Depends on task 1.
- **Acceptance criteria:**
  - Every invariant is enforced on update as well as on create (NFR-08).
  - A project or timeline entry and its skills are saved atomically; a failure
    leaves neither changed.
  - A duplicate slug and a skill in use return typed errors, not driver errors.
  - Use cases are unit-tested against fakes, repositories against PostgreSQL.
  - `packages/core` still has no runtime dependencies (NFR-09).

### 3. Public read API

- **Description:** Add the public `GET` endpoints. Responses are cached and
  invalidated per resource, with one hour as the upper limit. The site does not
  use them yet. Depends on task 1.
- **Acceptance criteria:**
  - No public endpoint returns a draft (FR-28); each has a test for it.
  - Invalid `locale`, `limit` and `offset` values return 400; `limit` has a
    maximum.
  - Responses contain resolved strings, never `LocalizedText` (NFR-13).
  - A repeated request within the cache period does not query the database.

### 4. Authentication

- **Description:** Add the OAuth provider with GitHub sign-in, its tables as
  hand-written migrations, the consent page, and one token check shared by HTTP
  and MCP. Start with a short spike on `better-auth` with `@better-auth/mcp` and
  `mcp-handler`. Depends on task 1 and on the deployed URL from sprint 2.
- **Acceptance criteria:**
  - Signing in with any other GitHub account is denied and issues no token.
  - An expired, revoked or malformed token returns 401; a missing scope, 403.
  - If the allowed account id or a secret is not set, writing is denied. Public
    reads keep working.
  - Access can be revoked without a deployment.
  - Development and production use separate GitHub OAuth apps.
  - No secret is in a tracked file, a log or the client bundle (NFR-03).

### 5. Write API

- **Description:** Add the `/api/v1/admin` endpoints, and invalidate the cached
  reads a write affects. Make `pnpm db:seed` refuse a database that already has
  content unless it is explicitly overridden, since it would overwrite edits.
  Depends on tasks 2, 3 and 4.
- **Acceptance criteria:**
  - Every endpoint has tests for no token, missing scope and success.
  - After a successful write, the next public read returns the new content.
  - Changing a skill also refreshes the projects and timeline that show it.
  - An SVG with a script or event handler is rejected (NFR-07).
  - The local setup and CI, which seed an empty database, work unchanged.

### 6. MCP server

- **Description:** Add `/api/mcp` over Streamable HTTP, with tools to list, get,
  create, update, publish, unpublish and delete each resource. Depends on
  tasks 4 and 5.
- **Acceptance criteria:**
  - Claude Code and claude.ai connect with the URL and a browser sign-in; no key
    is copied.
  - Creating returns a draft and says so.
  - Delete tools are marked destructive, require the item's current slug or name
    as confirmation, and report what was removed.
  - Domain errors reach the client as readable messages naming the field.
  - A project is created, published, edited, unpublished and deleted from an MCP
    client, and the result of each step is observed on the site.

### 7. The site reads through the API

- **Description:** Move projects, timeline, stat band, social links and project
  detail to the public API. Remove `loadMoreTimeline`. Give `Skeleton` a loading
  state distinct from its "absent" state. Depends on task 3.
- **Acceptance criteria:**
  - Every section that fetches has a loading, an error and an empty state.
  - Skeletons reserve the size of the content; loading causes no visible shift
    at 380 px, 760 px or desktop (NFR-04).
  - An error offers "try again" in the page's language, and one failed section
    does not affect the others.
  - Loading is announced once per section to screen readers, and the shimmer
    respects `prefers-reduced-motion`.
  - An unknown or unpublished slug returns HTTP 404 (FR-27).
  - Entry animations run when content arrives, not on the skeleton (FR-07,
    FR-21).
  - No Client Component imports `@portfolio/db`; Lighthouse accessibility stays
    at or above 95 (NFR-06).
  - A mockup of the skeletons is approved before implementation.

## Order

Task 1 comes first. Then two tracks can advance separately:

- **Site:** 3, then 7.
- **Writing:** 2 and 4, then 5 (which also needs 3), then 6.

## Sprint Definition of Done

1. Every acceptance criterion is checked against a running system.
2. A visitor who is not signed in can read every published section.
3. A write without the author's token is rejected by HTTP and MCP alike.
4. Content published through MCP appears on the site without a deployment.
5. No content is served by a Server Action.
6. The documents match what runs.

## Uncertainties

| # | Gap | Blocks |
| --- | --- | --- |
| U-1 | The production URL is not confirmed. Issues #28 and #29 are open, and a green CD run does not prove that the Vercel build succeeded. | Task 4 |
| U-2 | The authentication packages had not been tried together. **Partly resolved in #34:** a spike built the provider and its schema on PostgreSQL. A full sign-in needs the author's GitHub OAuth app. | Task 4 |
| U-3 | Should other websites be able to call the public API from a browser (CORS)? Server and MCP clients are unaffected. Until answered, no CORS header is sent, so they cannot. | None |
| U-4 | May a published project's slug change? If so, does the old address redirect or return 404? Until answered, the slug of a published project cannot be changed. | None |
| U-5 | `CLAUDE.md` names `pt-BR` as the translation fallback and `en` as a locale; `requirements.md` and the code use `en-US` for both. **Resolved in #34:** `CLAUDE.md` and `CONTRIBUTING.md` corrected. | None |

U-3 and U-4 are the author's to answer.

## Scope

**In scope:** the seven tasks above.

**Out of scope:** an admin screen; hero copy and the availability badge, which
stay in code and still need a deployment; image upload; the skills orbit (3.7);
the `/projetos` list page (4.1); telemetry (Phase 6).

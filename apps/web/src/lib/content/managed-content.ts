import {
  type ContentPatch,
  ContentNotFoundError,
  type DisplaySettingsProperties,
  InvalidContentError,
  ManageProjects,
  ManageSettings,
  ManageSkills,
  ManageSocialLinks,
  ManageTimeline,
  type Stored,
} from '@portfolio/core';
import {
  exclusively,
  getPool,
  PostgresProjectRepository,
  PostgresSettingsRepository,
  PostgresSkillRepository,
  PostgresSocialLinkRepository,
  PostgresTimelineRepository,
  type Queryable,
} from '@portfolio/db';
import { revalidateTag } from 'next/cache';
import { z } from 'zod';

import * as CACHE_CONSTANTS from './constants/cache';
import * as CONTENT_SCHEMAS from './schemas';

type Resource = keyof typeof CACHE_CONSTANTS.TAGS;

/** What the use cases of every resource have in common. */
interface ContentManager<Content extends object> {
  list(): Promise<Stored<Content>[]>;
  get(id: string): Promise<Stored<Content>>;
  create(patch: ContentPatch<Content>): Promise<Stored<Content>>;
  update(id: string, patch: ContentPatch<Content>): Promise<Stored<Content>>;
  delete(id: string, confirmation: string): Promise<Stored<Content>>;
}

interface StoredItem {
  readonly id: string;
}

/**
 * One resource as the author's clients edit it. Input is `unknown` on purpose:
 * it is checked here, so neither HTTP nor MCP can forget to.
 */
export interface ManagedResource {
  readonly create: { readonly schema: z.ZodObject; run(input: unknown): Promise<StoredItem> };
  readonly update: {
    readonly schema: z.ZodObject;
    run(id: string, input: unknown): Promise<StoredItem>;
  };
  list(): Promise<readonly StoredItem[]>;
  get(id: string): Promise<StoredItem>;
  delete(id: string, confirmation: string): Promise<StoredItem>;
}

const ids = { next: () => crypto.randomUUID() };

/**
 * The composition root for writing, shared by the admin API and the MCP tools.
 *
 * The list after each name is what a write makes stale. A project or timeline
 * entry decides which skills are public (FR-43), and both show skill names.
 */
export const MANAGED_CONTENT: Readonly<Record<Resource, ManagedResource>> = {
  projects: managed(
    ['projects', 'skills'],
    CONTENT_SCHEMAS.PROJECT,
    (db) => new ManageProjects(new PostgresProjectRepository(db), ids),
  ),
  timeline: managed(
    ['timeline', 'skills'],
    CONTENT_SCHEMAS.TIMELINE_ENTRY,
    (db) => new ManageTimeline(new PostgresTimelineRepository(db), ids),
  ),
  skills: managed(
    ['skills', 'projects', 'timeline'],
    CONTENT_SCHEMAS.SKILL,
    (db) => new ManageSkills(new PostgresSkillRepository(db), ids),
  ),
  'social-links': managed(
    ['social-links'],
    CONTENT_SCHEMAS.SOCIAL_LINK,
    (db) => new ManageSocialLinks(new PostgresSocialLinkRepository(db), ids),
  ),
};

/** Names the lock that keeps two edits of the settings from undoing each other. */
const SETTINGS_KEY = 'settings';

/** The settings of the site (FR-50). They decide what the two lists of the home page hold. */
export const MANAGED_SETTINGS = {
  get: (): Promise<DisplaySettingsProperties> =>
    new ManageSettings(new PostgresSettingsRepository(getPool())).get(),
  update: async (input: unknown): Promise<DisplaySettingsProperties> => {
    const patch = check(CONTENT_SCHEMAS.SETTINGS, input);
    const settings = await exclusively(getPool(), SETTINGS_KEY, (db) =>
      new ManageSettings(new PostgresSettingsRepository(db)).update(patch),
    );

    expire(['projects', 'timeline']);

    return settings;
  },
};

export function findManagedResource(name: string): ManagedResource | null {
  return Object.hasOwn(MANAGED_CONTENT, name) ? MANAGED_CONTENT[name as Resource] : null;
}

function managed<Content extends object>(
  stale: readonly Resource[],
  schemas: CONTENT_SCHEMAS.ContentSchemas<ContentPatch<Content>>,
  manager: (db: Queryable) => ContentManager<Content>,
): ManagedResource {
  /** An edit or a deletion of one item, never at the same time as another. */
  const change = async (
    id: string,
    work: (manager: ContentManager<Content>) => Promise<StoredItem>,
  ): Promise<StoredItem> =>
    exclusively(getPool(), checkId(id).toLowerCase(), (db) => work(manager(db)));

  /** Expires the cache only once the write has succeeded. */
  const written = async (item: Promise<StoredItem>): Promise<StoredItem> => {
    const result = await item;

    expire(stale);

    return result;
  };

  return {
    list: () => manager(getPool()).list(),
    get: async (id) => manager(getPool()).get(checkId(id)),
    create: {
      schema: schemas.create,
      run: async (input) => written(manager(getPool()).create(check(schemas.create, input))),
    },
    update: {
      schema: schemas.update,
      run: async (id, input) =>
        written(change(id, (items) => items.update(id, check(schemas.update, input)))),
    },
    delete: async (id, confirmation) =>
      written(change(id, (items) => items.delete(id, confirmation))),
  };
}

function expire(stale: readonly Resource[]): void {
  for (const resource of stale) {
    revalidateTag(CACHE_CONSTANTS.TAGS[resource], { expire: 0 });
  }
}

function check<Output>(schema: z.ZodType<Output>, input: unknown): Output {
  const result = schema.safeParse(input);

  if (result.success) {
    return result.data;
  }

  const [issue] = result.error.issues;
  const field = issue === undefined || issue.path.length === 0 ? null : issue.path.join('.');

  throw new InvalidContentError(field, issue?.message ?? 'The content is not valid.');
}

/** An id that is not a UUID names nothing, and PostgreSQL would raise an error for it. */
function checkId(id: string): string {
  if (!z.guid().safeParse(id).success) {
    throw new ContentNotFoundError('item', id);
  }

  return id;
}

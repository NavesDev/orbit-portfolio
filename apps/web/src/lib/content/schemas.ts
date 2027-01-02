import { LOCALES, SKILL_CATEGORIES, TIMELINE_KINDS } from '@portfolio/core';
import { z } from 'zod';

/**
 * The shape of what the author's clients send, for HTTP and MCP alike.
 *
 * Shape only: which fields exist and their types, with a description an MCP
 * client shows to its model. Lengths, URLs, SVG safety and dates stay in the
 * domain. Objects are strict, so a misspelled field is an error and not a
 * change that silently did not happen.
 */
export interface ContentSchemas<Patch> {
  readonly create: z.ZodObject & z.ZodType<Patch>;
  readonly update: z.ZodObject & z.ZodType<Patch>;
}

const localized = <Value extends z.ZodType>(value: Value) =>
  z.strictObject(
    Object.fromEntries(LOCALES.map((locale) => [locale, value.exactOptional()])) as Record<
      (typeof LOCALES)[number],
      z.ZodExactOptional<Value>
    >,
  );

const text = localized(z.string());
const date = z.string().describe('YYYY-MM-DD');
const sortOrder = z.int32().describe('Position in the list, lowest first. Default 0.');
const isFeatured = z.boolean();
const isPublished = z.boolean().describe('Whether visitors can see it.');
const skills = z
  .array(
    z.strictObject({
      skillId: z.guid(),
      usageNote: text.nullable().describe('How the skill was applied here.'),
    }),
  )
  .describe('The complete list. It replaces the stored one.');

const project = z.strictObject({
  slug: z.string().describe('Address of the project page: lowercase words joined by hyphens.'),
  title: text.describe('en-US is required.'),
  category: text.nullable(),
  description: text.nullable().describe('Markdown. The first paragraph is the card summary.'),
  tags: localized(z.array(z.string())).nullable(),
  repoUrl: z.string().nullable(),
  liveUrl: z.string().nullable(),
  progressPercent: z.int().nullable().describe('0 to 100.'),
  startedOn: date.nullable(),
  endedOn: date.nullable().describe('YYYY-MM-DD. null while ongoing.'),
  visualSvg: z.string().nullable().describe('Decorative inline SVG, without scripts.'),
  imageUrls: z
    .array(z.string())
    .describe(
      'Up to 8 screenshots, best at 4:3. Each is an https URL, or a path on this site such as /projects/navi.webp. The first is the cover and the second replaces it on hover, or when centered on a phone. The project page shows all. The list replaces the stored one.',
    ),
  isFeatured: isFeatured.describe('Whether the home page shows it.'),
  isPublished,
  sortOrder,
  skills,
});

const timelineEntry = z.strictObject({
  kind: z.enum(TIMELINE_KINDS),
  title: text.describe('en-US is required.'),
  organization: z.string(),
  description: text.nullable(),
  credentialUrl: z.string().nullable(),
  startedOn: date,
  endedOn: date.nullable().describe('YYYY-MM-DD. null while ongoing, or if it never expires.'),
  isFeatured,
  isPublished,
  sortOrder,
  skills,
});

const skill = z.strictObject({
  name: z.string(),
  category: z.enum(SKILL_CATEGORIES),
  imageUrl: z
    .string()
    .nullable()
    .describe(
      'Logo shown in the skills orbit: a square PNG or WebP with a transparent background. An https URL, or a path on this site such as /skills/docker.png. null shows the name instead.',
    ),
  relatedSkillIds: z
    .array(z.guid())
    .describe(
      'Ids of the skills that go with this one, such as JUnit for Java. The complete list: it replaces the stored one. A relation holds in both directions.',
    ),
  sortOrder,
});

const socialLink = z.strictObject({
  platform: z.string().describe('Also the accessible name of the link.'),
  url: z.string().describe('https: or mailto:'),
  iconSvg: z.string().describe('Inline SVG icon, without scripts.'),
  isPublished,
  sortOrder,
});

/** Every field is optional: an absent one keeps its value. */
export const SETTINGS = z
  .strictObject({
    featuredProjectsLimit: z
      .int()
      .describe('The most featured projects the home page shows. 1 to 50, 3 at first.'),
    timelinePageSize: z
      .int()
      .describe(
        'How many timeline entries show at first, and how many "show more" adds. 1 to 50, 4 at first.',
      ),
  })
  .partial();

/*
 * `isPublished` is absent from every create: new content is a draft, and saying
 * so is better than ignoring a field that asked for something else.
 */
export const PROJECT = {
  create: project.omit({ isPublished: true }).partial().required({ slug: true, title: true }),
  update: project.partial(),
};

export const TIMELINE_ENTRY = {
  create: timelineEntry
    .omit({ isPublished: true })
    .partial()
    .required({ kind: true, title: true, organization: true, startedOn: true }),
  update: timelineEntry.partial(),
};

export const SKILL = {
  create: skill.partial().required({ name: true, category: true }),
  update: skill.partial(),
};

export const SOCIAL_LINK = {
  create: socialLink
    .omit({ isPublished: true })
    .partial()
    .required({ platform: true, url: true, iconSvg: true }),
  update: socialLink.partial(),
};

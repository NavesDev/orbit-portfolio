import type { Locale } from '../../domain/enums/locale.ts';
import type { SkillCategory } from '../../domain/enums/skill-category.ts';
import type { TimelineKind } from '../../domain/enums/timeline-kind.ts';

/**
 * Content as its author edits it: plain data with every locale present.
 *
 * Not to be confused with the `*View` DTOs, which a visitor receives and which
 * are already resolved to one language (NFR-13).
 */
export type LocalizedValues<Value = string> = Partial<Record<Locale, Value>>;

export interface SkillLinkContent {
  readonly skillId: string;
  readonly usageNote: LocalizedValues | null;
}

export interface ProjectContent {
  readonly slug: string;
  readonly title: LocalizedValues;
  readonly category: LocalizedValues | null;
  readonly description: LocalizedValues | null;
  readonly tags: LocalizedValues<readonly string[]> | null;
  readonly repoUrl: string | null;
  readonly liveUrl: string | null;
  readonly progressPercent: number | null;
  readonly startedOn: string | null;
  readonly endedOn: string | null;
  readonly visualSvg: string | null;
  readonly imageUrls: readonly string[];
  readonly isFeatured: boolean;
  readonly isPublished: boolean;
  readonly sortOrder: number;
  readonly skills: readonly SkillLinkContent[];
}

export interface TimelineEntryContent {
  readonly kind: TimelineKind;
  readonly title: LocalizedValues;
  readonly organization: string;
  readonly description: LocalizedValues | null;
  readonly credentialUrl: string | null;
  readonly startedOn: string;
  readonly endedOn: string | null;
  readonly isFeatured: boolean;
  readonly isPublished: boolean;
  readonly sortOrder: number;
  readonly skills: readonly SkillLinkContent[];
}

export interface SkillContent {
  readonly name: string;
  readonly category: SkillCategory;
  readonly imageUrl: string | null;
  /** A relation holds in both directions, so editing one skill changes the other. */
  readonly relatedSkillIds: readonly string[];
  readonly sortOrder: number;
}

export interface SocialLinkContent {
  readonly platform: string;
  readonly url: string;
  readonly iconSvg: string;
  readonly isPublished: boolean;
  readonly sortOrder: number;
}

/** Stored content, with the id that names it. */
export type Stored<Content> = Content & { readonly id: string };

/**
 * The fields an author sends. An absent one keeps its current value on update,
 * or its default on create.
 */
export type ContentPatch<Content> = {
  readonly [Field in keyof Content]?: Content[Field] | undefined;
};

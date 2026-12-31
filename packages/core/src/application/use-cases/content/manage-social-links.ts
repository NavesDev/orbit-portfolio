import { SocialLink } from '../../../domain/entities/social-link.ts';
import {
  InvalidSocialLinkError,
  SOCIAL_LINK_VIOLATIONS,
  type SocialLinkViolation,
} from '../../../domain/errors/invalid-social-link-error.ts';
import { IconSvg } from '../../../domain/value-objects/icon-svg.ts';
import type { SocialLinkContent } from '../../dto/content.ts';
import { InvalidContentError } from '../../errors/invalid-content-error.ts';
import type { IdGenerator } from '../../ports/id-generator.ts';
import type { SocialLinkRepository } from '../../ports/social-link-repository.ts';
import { field } from './fields.ts';
import { ManageContent } from './manage-content.ts';

/** The entity checks three fields itself, so its violation says which one failed. */
const FIELD_BY_VIOLATION: Partial<Record<SocialLinkViolation, keyof SocialLinkContent>> = {
  [SOCIAL_LINK_VIOLATIONS.MISSING_PLATFORM]: 'platform',
  [SOCIAL_LINK_VIOLATIONS.PLATFORM_OVER_BUDGET]: 'platform',
  [SOCIAL_LINK_VIOLATIONS.SORT_ORDER_NOT_AN_INTEGER]: 'sortOrder',
};

export class ManageSocialLinks extends ManageContent<SocialLink, SocialLinkContent> {
  protected readonly resource = 'social link';

  constructor(
    private readonly links: SocialLinkRepository,
    ids: IdGenerator,
  ) {
    super(links, ids);
  }

  protected defaults(): Partial<SocialLinkContent> {
    return { sortOrder: 0 };
  }

  protected enforcedOnCreate(): Partial<SocialLinkContent> {
    return { isPublished: false };
  }

  protected build(id: string, content: SocialLinkContent): SocialLink {
    const iconSvg = field('iconSvg', () => IconSvg.create(content.iconSvg));

    try {
      return SocialLink.create({ ...content, id, iconSvg });
    } catch (error) {
      if (error instanceof InvalidSocialLinkError) {
        const rejected = FIELD_BY_VIOLATION[error.violation] ?? 'url';

        throw new InvalidContentError(rejected, error.message, { cause: error });
      }

      throw error;
    }
  }

  protected persist(link: SocialLink): Promise<void> {
    return this.links.save(link);
  }

  protected toContent(link: SocialLink): Promise<SocialLinkContent> {
    return Promise.resolve({
      platform: link.platform,
      url: link.url,
      iconSvg: link.iconSvg.toString(),
      isPublished: link.isPublished,
      sortOrder: link.sortOrder,
    });
  }

  protected nameOf(link: SocialLink): string {
    return link.platform;
  }
}

import { DESCRIPTION_MAX_LENGTH, TITLE_MAX_LENGTH } from '../../../domain/constants/text-budgets.ts';
import { TimelineEntry } from '../../../domain/entities/timeline-entry.ts';
import { DEFAULT_LOCALE } from '../../../domain/enums/locale.ts';
import { isTimelineKind, TIMELINE_KINDS } from '../../../domain/enums/timeline-kind.ts';
import { DateRange } from '../../../domain/value-objects/date-range.ts';
import { LocalizedText } from '../../../domain/value-objects/localized-text.ts';
import { Url } from '../../../domain/value-objects/url.ts';
import type { TimelineEntryContent } from '../../dto/content.ts';
import { InvalidContentError } from '../../errors/invalid-content-error.ts';
import type { IdGenerator } from '../../ports/id-generator.ts';
import type { TimelineRepository } from '../../ports/timeline-repository.ts';
import { field, fromSkillLinks, optional, toSkillLinks } from './fields.ts';
import { ManageContent } from './manage-content.ts';

export class ManageTimeline extends ManageContent<TimelineEntry, TimelineEntryContent> {
  protected readonly resource = 'timeline entry';

  constructor(
    private readonly entries: TimelineRepository,
    ids: IdGenerator,
  ) {
    super(entries, ids);
  }

  protected defaults(): Partial<TimelineEntryContent> {
    return {
      description: null,
      credentialUrl: null,
      endedOn: null,
      isFeatured: false,
      sortOrder: 0,
      skills: [],
    };
  }

  protected enforcedOnCreate(): Partial<TimelineEntryContent> {
    return { isPublished: false };
  }

  protected build(id: string, content: TimelineEntryContent): TimelineEntry {
    const { kind, organization, isFeatured, isPublished, sortOrder } = content;

    if (!isTimelineKind(kind)) {
      throw new InvalidContentError('kind', `A kind must be one of ${TIMELINE_KINDS.join(', ')}.`);
    }

    /* The timeline is ordered by this date, and the column does not allow null. */
    if (typeof content.startedOn !== 'string') {
      throw new InvalidContentError('startedOn', 'A timeline entry needs a start date.');
    }

    const properties = {
      id,
      kind,
      title: field('title', () => LocalizedText.create(content.title, TITLE_MAX_LENGTH)),
      organization,
      description: optional('description', content.description, (value) =>
        LocalizedText.create(value, DESCRIPTION_MAX_LENGTH),
      ),
      credentialUrl: optional('credentialUrl', content.credentialUrl, (value) => Url.create(value)),
      period: field('startedOn', () => DateRange.create(content)),
      isFeatured,
      isPublished,
      sortOrder,
    };

    return field(Number.isInteger(sortOrder) ? 'organization' : 'sortOrder', () =>
      TimelineEntry.create(properties),
    );
  }

  protected persist(entry: TimelineEntry, content: TimelineEntryContent): Promise<void> {
    return this.entries.save(entry, toSkillLinks(content.skills));
  }

  protected async toContent(entry: TimelineEntry): Promise<TimelineEntryContent> {
    return {
      kind: entry.kind,
      title: entry.title.toJSON(),
      organization: entry.organization,
      description: entry.description?.toJSON() ?? null,
      credentialUrl: entry.credentialUrl?.toString() ?? null,
      startedOn: entry.period.startedOn ?? '',
      endedOn: entry.period.endedOn,
      isFeatured: entry.isFeatured,
      isPublished: entry.isPublished,
      sortOrder: entry.sortOrder,
      skills: fromSkillLinks(await this.entries.listSkillLinks(entry.id)),
    };
  }

  /** An entry has no slug, so its title in the locale every entry must have. */
  protected nameOf(entry: TimelineEntry): string {
    return entry.title.resolve(DEFAULT_LOCALE);
  }
}

import { USAGE_NOTE_MAX_LENGTH } from '../../../domain/constants/text-budgets.ts';
import { DomainError } from '../../../domain/errors/domain-error.ts';
import { LocalizedText } from '../../../domain/value-objects/localized-text.ts';
import type { SkillLinkContent } from '../../dto/content.ts';
import { InvalidContentError } from '../../errors/invalid-content-error.ts';
import type { SkillLink } from '../../read-models/skill-link.ts';

/** Builds a value, and names the field when the domain rejects it. */
export function field<Value>(name: string | null, build: () => Value): Value {
  try {
    return build();
  } catch (error) {
    if (error instanceof DomainError) {
      throw new InvalidContentError(name, error.message, { cause: error });
    }

    throw error;
  }
}

/** The same, for a field that may be cleared. */
export function optional<Input, Value>(
  name: string,
  input: Input | null,
  build: (input: Input) => Value,
): Value | null {
  return input === null ? null : field(name, () => build(input));
}

export function toSkillLinks(content: readonly SkillLinkContent[]): SkillLink[] {
  if (new Set(content.map((link) => link.skillId)).size !== content.length) {
    throw new InvalidContentError('skills', 'Each skill may be listed only once.');
  }

  return content.map((link) => ({
    skillId: link.skillId,
    usageNote: optional('skills', link.usageNote, (note) =>
      LocalizedText.create(note, USAGE_NOTE_MAX_LENGTH),
    ),
  }));
}

export function fromSkillLinks(links: readonly SkillLink[]): SkillLinkContent[] {
  return links.map((link) => ({
    skillId: link.skillId,
    usageNote: link.usageNote?.toJSON() ?? null,
  }));
}

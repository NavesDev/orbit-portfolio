import type { SkillView } from '@portfolio/core';

export interface SkillSearch {
  readonly found: readonly SkillView[];
  /** What goes with a found skill and was not found itself (FR-46). */
  readonly related: readonly SkillView[];
}

/** Case, accents and punctuation do not matter: "nextjs" finds Next.js (FR-45). */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/** `null` when there is nothing to look for. A name that starts with the query comes first. */
export function searchSkills(skills: readonly SkillView[], query: string): SkillSearch | null {
  const wanted = normalize(query);

  if (wanted === '') {
    return null;
  }

  const startsWith = (skill: SkillView) => normalize(skill.name).startsWith(wanted);
  const matches = skills.filter((skill) => normalize(skill.name).includes(wanted));
  const found = [
    ...matches.filter(startsWith),
    ...matches.filter((skill) => !startsWith(skill)),
  ];

  return {
    found,
    related: skills.filter(
      (skill) => !found.includes(skill) && found.some(({ related }) => related.includes(skill.name)),
    ),
  };
}

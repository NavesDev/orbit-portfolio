import type { SkillLogos } from '../../hooks/use-skill-logos';
import { SkillLogo } from '../skills/skill-logo';
import styles from './project-tag.module.css';

/** A tag or an applied skill, with the logo of the skill of that name. */
export function ProjectTag({
  name,
  logos,
  title,
}: {
  readonly name: string;
  readonly logos: SkillLogos;
  readonly title?: string | undefined;
}) {
  return (
    <span className={styles.tag} title={title}>
      <SkillLogo skill={{ imageUrl: logos.get(name) ?? null }} className={styles.logo} />
      {name}
    </span>
  );
}

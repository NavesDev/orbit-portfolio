import type { Project } from '../../../domain/entities/project.ts';

/**
 * `sort_order` first, then `started_on` descending — the default ordering
 * `data-model.md` documents for any collection, applied here the same way
 * `ListSocialLinks` applies its own tiebreak: in the use case, so a fake
 * repository and the real one produce identical output.
 */
export function byOrder(left: Project, right: Project): number {
  if (left.sortOrder !== right.sortOrder) {
    return left.sortOrder - right.sortOrder;
  }

  const leftStarted = left.period.startedOn ?? '';
  const rightStarted = right.period.startedOn ?? '';

  return rightStarted.localeCompare(leftStarted);
}

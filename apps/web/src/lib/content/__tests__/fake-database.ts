import {
  FakeProjectRepository,
} from '../../../../../../packages/core/src/application/ports/__fakes__/fake-project-repository.ts';
import { FakeSettingsRepository } from '../../../../../../packages/core/src/application/ports/__fakes__/fake-settings-repository.ts';
import { FakeSkillRepository } from '../../../../../../packages/core/src/application/ports/__fakes__/fake-skill-repository.ts';
import { FakeSocialLinkRepository } from '../../../../../../packages/core/src/application/ports/__fakes__/fake-social-link-repository.ts';
import { FakeTimelineRepository } from '../../../../../../packages/core/src/application/ports/__fakes__/fake-timeline-repository.ts';

/** A constructor that always hands back the same instance, as a table would. */
const always = (instance: object) =>
  class {
    constructor() {
      return instance;
    }
  };

/**
 * `@portfolio/db` with `core`'s fakes behind it, so a route test runs the real
 * use cases. The repositories themselves are tested against PostgreSQL.
 */
export function fakeDatabase() {
  return {
    getPool: () => null,
    exclusively: (_pool: null, _key: string, work: (db: null) => Promise<unknown>) => work(null),
    PostgresProjectRepository: always(new FakeProjectRepository()),
    PostgresSettingsRepository: always(new FakeSettingsRepository()),
    PostgresSkillRepository: always(new FakeSkillRepository()),
    PostgresSocialLinkRepository: always(new FakeSocialLinkRepository()),
    PostgresTimelineRepository: always(new FakeTimelineRepository()),
  };
}

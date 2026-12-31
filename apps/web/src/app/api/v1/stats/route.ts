import { respondPublic } from '../../../../lib/http/respond';
import { resolveStatFigures } from '../../../../lib/stats/figures';
import { createDeveloperStatsProvider } from '../../../../lib/stats/stats-provider';

export function GET(): Promise<Response> {
  return respondPublic(() => resolveStatFigures(new Date(), createDeveloperStatsProvider()));
}

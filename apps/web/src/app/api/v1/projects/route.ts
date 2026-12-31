import { listFeaturedProjects, listProjects } from '../../../../lib/content/public-content';
import { readFlag, readLocale } from '../../../../lib/http/query';
import { respondPublic } from '../../../../lib/http/respond';

export function GET(request: Request): Promise<Response> {
  return respondPublic(async () => {
    const locale = readLocale(request);

    return readFlag(request, 'featured') ? listFeaturedProjects(locale) : listProjects(locale);
  });
}

import { getProject } from '../../../../../lib/content/public-content';
import { notFound } from '../../../../../lib/http/api-error';
import { readLocale } from '../../../../../lib/http/query';
import { respondPublic } from '../../../../../lib/http/respond';

export function GET(
  request: Request,
  { params }: { readonly params: Promise<{ slug: string }> },
): Promise<Response> {
  return respondPublic(async () => {
    const { slug } = await params;
    const project = await getProject(slug, readLocale(request));

    if (project === null) {
      throw notFound('No published project has this slug.');
    }

    return project;
  });
}

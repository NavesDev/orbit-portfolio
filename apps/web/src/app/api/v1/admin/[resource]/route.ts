import { respondAdmin } from '../../../../../lib/auth/authorize';
import * as SCOPE_CONSTANTS from '../../../../../lib/auth/constants/scopes';
import { readJson, requireResource } from '../../../../../lib/content/admin-request';

interface Context {
  readonly params: Promise<{ resource: string }>;
}

export function GET(request: Request, { params }: Context): Promise<Response> {
  return respondAdmin(request, SCOPE_CONSTANTS.CONTENT_READ, async () => {
    const { resource } = await params;

    return { items: await requireResource(resource).list() };
  });
}

export function POST(request: Request, { params }: Context): Promise<Response> {
  return respondAdmin(
    request,
    SCOPE_CONSTANTS.CONTENT_WRITE,
    async () => {
      const { resource } = await params;

      return requireResource(resource).create.run(await readJson(request));
    },
    201,
  );
}

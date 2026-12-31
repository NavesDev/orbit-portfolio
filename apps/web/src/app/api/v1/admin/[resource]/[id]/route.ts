import { respondAdmin } from '../../../../../../lib/auth/authorize';
import * as SCOPE_CONSTANTS from '../../../../../../lib/auth/constants/scopes';
import { readJson, requireResource } from '../../../../../../lib/content/admin-request';

interface Context {
  readonly params: Promise<{ resource: string; id: string }>;
}

export function GET(request: Request, { params }: Context): Promise<Response> {
  return respondAdmin(request, SCOPE_CONSTANTS.CONTENT_READ, async () => {
    const { resource, id } = await params;

    return requireResource(resource).get(id);
  });
}

export function PATCH(request: Request, { params }: Context): Promise<Response> {
  return respondAdmin(request, SCOPE_CONSTANTS.CONTENT_WRITE, async () => {
    const { resource, id } = await params;

    return requireResource(resource).update.run(id, await readJson(request));
  });
}

/** `?confirm=` repeats the item's name, so a wrong id deletes nothing. */
export function DELETE(request: Request, { params }: Context): Promise<Response> {
  return respondAdmin(request, SCOPE_CONSTANTS.CONTENT_DELETE, async () => {
    const { resource, id } = await params;
    const confirmation = new URL(request.url).searchParams.get('confirm') ?? '';

    return requireResource(resource).delete(id, confirmation);
  });
}

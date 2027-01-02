import { respondAdmin } from '../../../../../lib/auth/authorize';
import * as SCOPE_CONSTANTS from '../../../../../lib/auth/constants/scopes';
import { readJson } from '../../../../../lib/content/admin-request';
import { MANAGED_SETTINGS } from '../../../../../lib/content/managed-content';

/** Settings are not a list of items, so they have an address without an id. */
export function GET(request: Request): Promise<Response> {
  return respondAdmin(request, SCOPE_CONSTANTS.CONTENT_READ, () => MANAGED_SETTINGS.get());
}

export function PATCH(request: Request): Promise<Response> {
  return respondAdmin(request, SCOPE_CONSTANTS.CONTENT_WRITE, async () =>
    MANAGED_SETTINGS.update(await readJson(request)),
  );
}

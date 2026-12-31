import { getAuth } from '../../../../lib/auth/auth';
import { notConfigured } from '../../../../lib/auth/authorize';
import { toErrorResponse } from '../../../../lib/http/respond';

async function handle(request: Request): Promise<Response> {
  return getAuth()?.auth.handler(request) ?? toErrorResponse(notConfigured());
}

export { handle as GET, handle as POST };

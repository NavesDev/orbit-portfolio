import { createMcpHandler } from 'mcp-handler';

import { withScope } from '../../../lib/auth/authorize';
import * as SCOPE_CONSTANTS from '../../../lib/auth/constants/scopes';
import { toErrorResponse } from '../../../lib/http/respond';
import * as MCP_CONSTANTS from '../../../lib/mcp/constants/mcp';
import { registerTools } from '../../../lib/mcp/register-tools';

/** The MCP endpoint. A server is built per request, so scopes never leak between callers. */
async function handle(request: Request): Promise<Response> {
  try {
    return await withScope(request, SCOPE_CONSTANTS.CONTENT_READ, (granted) =>
      createMcpHandler((server) => registerTools(server, granted), {
        serverInfo: MCP_CONSTANTS.SERVER_INFO,
      })(request),
    );
  } catch (error) {
    return toErrorResponse(error);
  }
}

export { handle as DELETE, handle as GET, handle as POST };

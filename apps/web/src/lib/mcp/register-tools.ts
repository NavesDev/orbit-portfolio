import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';

import * as SCOPE_CONSTANTS from '../auth/constants/scopes';
import {
  MANAGED_CONTENT,
  MANAGED_SETTINGS,
  type ManagedResource,
} from '../content/managed-content';
import * as CONTENT_SCHEMAS from '../content/schemas';
import { toApiError } from '../http/respond';

interface ToolSet {
  readonly resource: ManagedResource;
  readonly one: string;
  readonly many: string;
  /** What the author repeats to delete an item. */
  readonly confirmBy: string;
  readonly hasDrafts: boolean;
}

const TOOL_SETS: readonly ToolSet[] = [
  {
    resource: MANAGED_CONTENT.projects,
    one: 'project',
    many: 'projects',
    confirmBy: 'slug',
    hasDrafts: true,
  },
  {
    resource: MANAGED_CONTENT.timeline,
    one: 'timeline_entry',
    many: 'timeline_entries',
    confirmBy: 'en-US title',
    hasDrafts: true,
  },
  {
    resource: MANAGED_CONTENT.skills,
    one: 'skill',
    many: 'skills',
    confirmBy: 'name',
    hasDrafts: false,
  },
  {
    resource: MANAGED_CONTENT['social-links'],
    one: 'social_link',
    many: 'social_links',
    confirmBy: 'platform',
    hasDrafts: true,
  },
];

const READ_ONLY = { readOnlyHint: true, openWorldHint: false };
const WRITE = { readOnlyHint: false, destructiveHint: false, openWorldHint: false };
const DESTRUCTIVE = { readOnlyHint: false, destructiveHint: true, openWorldHint: false };

const id = z.string().describe('The id a list tool returned.');

/**
 * One tool per operation and resource. Each checks its own scope, because the
 * endpoint as a whole only asks for the right to read.
 */
export function registerTools(server: McpServer, granted: ReadonlySet<string>): void {
  const run = async (scope: SCOPE_CONSTANTS.ContentScope, action: () => Promise<Result>) => {
    if (!granted.has(scope)) {
      return failure(`This connection was not granted ${scope}. Connect again and allow it.`);
    }

    try {
      const { summary, data } = await action();

      return {
        content: [{ type: 'text' as const, text: `${summary}\n${JSON.stringify(data, null, 2)}` }],
      };
    } catch (error) {
      return failure(describe(error));
    }
  };

  server.registerTool(
    'get_settings',
    {
      title: 'Get the settings',
      description: 'How many featured projects and timeline entries the home page shows.',
      inputSchema: z.strictObject({}),
      annotations: READ_ONLY,
    },
    () =>
      run(SCOPE_CONSTANTS.CONTENT_READ, async () => ({
        summary: 'The settings.',
        data: await MANAGED_SETTINGS.get(),
      })),
  );

  server.registerTool(
    'update_settings',
    {
      title: 'Edit the settings',
      description:
        'Changes how many featured projects and timeline entries the home page shows. ' +
        'Changes the fields sent and keeps the others. Visitors see it at once.',
      inputSchema: CONTENT_SCHEMAS.SETTINGS,
      annotations: { ...WRITE, idempotentHint: true },
    },
    (input) =>
      run(SCOPE_CONSTANTS.CONTENT_WRITE, async () => ({
        summary: 'Updated the settings.',
        data: await MANAGED_SETTINGS.update(input),
      })),
  );

  for (const { resource, one, many, confirmBy, hasDrafts } of TOOL_SETS) {
    const name = one.replace('_', ' ');
    const names = many.replace('_', ' ');

    server.registerTool(
      `list_${many}`,
      {
        title: `List ${names}`,
        description: `Every ${name}${hasDrafts ? ', drafts included' : ''}, in every language.`,
        inputSchema: z.strictObject({}),
        annotations: READ_ONLY,
      },
      () =>
        run(SCOPE_CONSTANTS.CONTENT_READ, async () => {
          const items = await resource.list();

          return { summary: `${items.length} ${names}.`, data: items };
        }),
    );

    server.registerTool(
      `get_${one}`,
      {
        title: `Get a ${name}`,
        description: `One ${name}, in every language.`,
        inputSchema: z.strictObject({ id }),
        annotations: READ_ONLY,
      },
      (input) =>
        run(SCOPE_CONSTANTS.CONTENT_READ, async () => ({
          summary: `The ${name}.`,
          data: await resource.get(input.id),
        })),
    );

    server.registerTool(
      `create_${one}`,
      {
        title: `Create a ${name}`,
        description: hasDrafts
          ? `Creates a draft. Visitors do not see it until publish_${one} is called.`
          : `Creates a ${name}. Visitors see it once published content uses it.`,
        inputSchema: resource.create.schema,
        annotations: WRITE,
      },
      (input) =>
        run(SCOPE_CONSTANTS.CONTENT_WRITE, async () => ({
          summary: hasDrafts ? 'Created as a draft. It is not public yet.' : `Created the ${name}.`,
          data: await resource.create.run(input),
        })),
    );

    server.registerTool(
      `update_${one}`,
      {
        title: `Edit a ${name}`,
        description:
          'Changes the fields sent and keeps the others. null clears a field. ' +
          'A text field is replaced whole, so send every language it should keep.',
        inputSchema: z.strictObject({
          id,
          changes: hasDrafts
            ? resource.update.schema.omit({ isPublished: true })
            : resource.update.schema,
        }),
        annotations: WRITE,
      },
      (input) =>
        run(SCOPE_CONSTANTS.CONTENT_WRITE, async () => ({
          summary: `Updated the ${name}.`,
          data: await resource.update.run(input.id, input.changes),
        })),
    );

    if (hasDrafts) {
      for (const [verb, isPublished, summary] of [
        ['publish', true, 'Published. Visitors can see it now.'],
        ['unpublish', false, 'Unpublished. It is a draft again, and nothing was deleted.'],
      ] as const) {
        server.registerTool(
          `${verb}_${one}`,
          {
            title: `${verb === 'publish' ? 'Publish' : 'Unpublish'} a ${name}`,
            description: isPublished
              ? `Shows the ${name} to visitors.`
              : `Hides the ${name} from visitors and keeps it as a draft.`,
            inputSchema: z.strictObject({ id }),
            annotations: { ...WRITE, idempotentHint: true },
          },
          (input) =>
            run(SCOPE_CONSTANTS.CONTENT_WRITE, async () => ({
              summary,
              data: await resource.update.run(input.id, { isPublished }),
            })),
        );
      }
    }

    server.registerTool(
      `delete_${one}`,
      {
        title: `Delete a ${name}`,
        description:
          `Permanently deletes the ${name}. It cannot be undone.` +
          (hasDrafts ? ` To only hide it, use unpublish_${one}.` : ''),
        inputSchema: z.strictObject({
          id,
          confirm: z.string().describe(`The item's exact ${confirmBy}, as confirmation.`),
        }),
        annotations: DESTRUCTIVE,
      },
      (input) =>
        run(SCOPE_CONSTANTS.CONTENT_DELETE, async () => ({
          summary: `Permanently deleted this ${name}:`,
          data: await resource.delete(input.id, input.confirm),
        })),
    );
  }
}

interface Result {
  readonly summary: string;
  readonly data: unknown;
}

function failure(text: string) {
  return { isError: true, content: [{ type: 'text' as const, text }] };
}

/** An error of ours is explained; any other is logged and kept from the client. */
function describe(error: unknown): string {
  const known = toApiError(error);

  if (known === null) {
    console.error('An MCP tool failed.', error);

    return 'Something went wrong on the server.';
  }

  return known.field === null ? known.message : `${known.field}: ${known.message}`;
}

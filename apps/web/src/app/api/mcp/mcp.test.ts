// @vitest-environment node
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { browser, CONFIG, stubGithub, testAuth } from '../../../lib/auth/__tests__/sign-in-flow';
import { getAuth } from '../../../lib/auth/auth';
import { DELETE, GET, POST } from './route';

vi.mock('next/cache', () => ({ revalidateTag: vi.fn(), unstable_cache: (read: unknown) => read }));
vi.mock('../../../lib/auth/auth', () => ({ getAuth: vi.fn() }));
vi.mock('@portfolio/db', async () =>
  (await import('../../../lib/content/__tests__/fake-database')).fakeDatabase(),
);

const server = testAuth();
const tokens = { full: '', readOnly: '' };
let client: Client;

/** A real MCP client whose network is the route itself. */
async function connect(token: string): Promise<Client> {
  const route = { GET, POST, DELETE };
  client = new Client({ name: 'test', version: '1.0.0' });

  await client.connect(
    new StreamableHTTPClientTransport(new URL(`${CONFIG.siteUrl}/api/mcp`), {
      requestInit: { headers: { authorization: `Bearer ${token}` } },
      fetch: (url, init) => {
        const request = new Request(url, init);

        return route[request.method as keyof typeof route](request);
      },
    }),
  );

  return client;
}

async function call(name: string, input: Record<string, unknown> = {}) {
  const result = await client.callTool({ name, arguments: input });
  const [first] = result.content;
  const text = first?.type === 'text' ? first.text : '';
  const json = text.slice(text.indexOf('\n') + 1);

  return {
    isError: result.isError === true,
    text,
    data: () => JSON.parse(json) as Record<string, unknown> & { id: string },
  };
}

beforeAll(async () => {
  stubGithub(42);
  tokens.full = (
    await browser(server.auth).connect('content:read content:write content:delete')
  ).access_token;
  tokens.readOnly = (await browser(server.auth).connect('content:read')).access_token;
  vi.unstubAllGlobals();
  vi.mocked(getAuth).mockReturnValue({ auth: server.auth, config: CONFIG });
});

afterEach(async () => {
  await client?.close();
});

describe('the MCP endpoint', () => {
  it('tells a client without a token where to sign in', async () => {
    const response = await POST(new Request(`${CONFIG.siteUrl}/api/mcp`, { method: 'POST' }));

    expect(response.status).toBe(401);
    expect(response.headers.get('www-authenticate')).toContain(
      '/.well-known/oauth-protected-resource/api/mcp',
    );
  });

  it('offers every operation, and marks only deletion as destructive', async () => {
    const { tools } = await (await connect(tokens.full)).listTools();
    const destructive = tools.filter((tool) => tool.annotations?.destructiveHint === true);

    expect(tools).toHaveLength(28);
    expect(destructive.map((tool) => tool.name).sort()).toEqual([
      'delete_project',
      'delete_skill',
      'delete_social_link',
      'delete_timeline_entry',
    ]);
  });

  it('takes a project from draft to published to deleted', async () => {
    await connect(tokens.full);

    const created = await call('create_project', { slug: 'orbit', title: { 'en-US': 'Orbit' } });
    const { id, isPublished } = created.data();

    expect(created.text).toMatch(/draft/i);
    expect(isPublished).toBe(false);
    expect((await call('publish_project', { id })).data().isPublished).toBe(true);

    const edited = await call('update_project', { id, changes: { progressPercent: 50 } });

    expect(edited.data()).toMatchObject({ slug: 'orbit', progressPercent: 50, isPublished: true });
    expect((await call('unpublish_project', { id })).data().isPublished).toBe(false);

    const wrongName = await call('delete_project', { id, confirm: 'other' });

    expect(wrongName.isError).toBe(true);
    expect(wrongName.text).toContain('"orbit"');

    const deleted = await call('delete_project', { id, confirm: 'orbit' });

    expect(deleted.text).toMatch(/permanently deleted/i);
    expect(deleted.data().slug).toBe('orbit');
    expect((await call('get_project', { id })).isError).toBe(true);
  });

  it('offers and stores the screenshots of a project', async () => {
    const { tools } = await (await connect(tokens.full)).listTools();
    const schemaOf = (name: string) =>
      JSON.stringify(tools.find((tool) => tool.name === name)?.inputSchema);

    expect(schemaOf('create_project')).toContain('"imageUrls"');
    expect(schemaOf('update_project')).toContain('"imageUrls"');

    const imageUrls = ['/projects/alfred.webp', '/projects/alfred-2.webp'];
    const created = await call('create_project', {
      slug: 'with-images',
      title: { 'en-US': 'With images' },
      imageUrls: imageUrls.slice(0, 1),
    });

    expect(created.data().imageUrls).toEqual(imageUrls.slice(0, 1));

    const { id } = created.data();
    const edited = await call('update_project', { id, changes: { imageUrls } });

    expect(edited.data().imageUrls).toEqual(imageUrls);
  });

  it('stores the logo and the relations of a skill', async () => {
    const { tools } = await (await connect(tokens.full)).listTools();

    expect(
      JSON.stringify(tools.find((tool) => tool.name === 'update_skill')?.inputSchema),
    ).toContain('"imageUrl"');

    const { id } = (await call('create_skill', { name: 'Docker', category: 'tooling' })).data();
    const edited = await call('update_skill', { id, changes: { imageUrl: '/skills/docker.png' } });

    expect(edited.data().imageUrl).toBe('/skills/docker.png');

    const cicd = await call('create_skill', {
      name: 'CI/CD',
      category: 'tooling',
      relatedSkillIds: [id],
    });

    expect(cicd.data().relatedSkillIds).toEqual([id]);
  });

  it('reads and edits the settings', async () => {
    await connect(tokens.full);

    expect((await call('get_settings')).data()).toEqual({
      featuredProjectsLimit: 3,
      timelinePageSize: 4,
    });
    expect((await call('update_settings', { timelinePageSize: 6 })).data()).toEqual({
      featuredProjectsLimit: 3,
      timelinePageSize: 6,
    });

    const refused = await call('update_settings', { featuredProjectsLimit: 0 });

    expect(refused.isError).toBe(true);
    expect(refused.text).toMatch(/^featuredProjectsLimit: /);

    await client.close();
    await connect(tokens.readOnly);

    expect((await call('get_settings')).isError).toBe(false);
    expect((await call('update_settings', { timelinePageSize: 9 })).text).toContain('content:write');
  });

  it('explains a refused value by naming the field', async () => {
    await connect(tokens.full);

    const result = await call('create_project', { slug: 'Not A Slug', title: { 'en-US': 'A' } });

    expect(result.isError).toBe(true);
    expect(result.text).toMatch(/^slug: /);
  });

  it('checks the scope of each tool, not only of the endpoint', async () => {
    await connect(tokens.readOnly);

    expect((await call('list_projects')).isError).toBe(false);

    const refused = await call('create_skill', { name: 'SQL', category: 'backend' });

    expect(refused.isError).toBe(true);
    expect(refused.text).toContain('content:write');
    expect((await call('delete_skill', { id: 'x', confirm: 'x' })).text).toContain('content:delete');
  });
});

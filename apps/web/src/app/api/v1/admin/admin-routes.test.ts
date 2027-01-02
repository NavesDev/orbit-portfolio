// @vitest-environment node
import { revalidateTag } from 'next/cache';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { browser, CONFIG, stubGithub, testAuth } from '../../../../lib/auth/__tests__/sign-in-flow';
import { getAuth } from '../../../../lib/auth/auth';
import { DELETE, GET as getOne, PATCH } from './[resource]/[id]/route';
import { GET as list, POST } from './[resource]/route';
import { GET as getSettings, PATCH as patchSettings } from './settings/route';

vi.mock('next/cache', () => ({ revalidateTag: vi.fn(), unstable_cache: (read: unknown) => read }));
vi.mock('../../../../lib/auth/auth', () => ({ getAuth: vi.fn() }));
vi.mock('@portfolio/db', async () =>
  (await import('../../../../lib/content/__tests__/fake-database')).fakeDatabase(),
);

const ICON = '<svg viewBox="0 0 24 24"><path d="M0 0"/></svg>';
/** Per resource: a valid item, the name that confirms its deletion, and what a write expires. */
const RESOURCES = [
  ['projects', { slug: 'orbit', title: { 'en-US': 'Orbit' } }, 'orbit', ['projects', 'skills']],
  [
    'timeline',
    {
      kind: 'academic',
      title: { 'en-US': 'Degree' },
      organization: 'UnB',
      startedOn: '2024-03-01',
    },
    'Degree',
    ['timeline', 'skills'],
  ],
  ['skills', { name: 'SQL', category: 'backend' }, 'SQL', ['skills', 'projects', 'timeline']],
  [
    'social-links',
    { platform: 'GitHub', url: 'https://github.com/NavesDev', iconSvg: ICON },
    'GitHub',
    ['social-links'],
  ],
] as const;

const server = testAuth();
let full = '';
let readOnly = '';

const request = (method: string, token: string | null, body?: unknown, query = '') =>
  new Request(`${CONFIG.siteUrl}/api/v1/admin/x${query}`, {
    method,
    headers: token === null ? {} : { authorization: `Bearer ${token}` },
    ...(body === undefined ? {} : { body: typeof body === 'string' ? body : JSON.stringify(body) }),
  });
const at = (resource: string, id = '') => ({ params: Promise.resolve({ resource, id }) });
const ID = '00000000-0000-4000-8000-000000000000';

beforeAll(async () => {
  stubGithub(42);
  full = (await browser(server.auth).connect('content:read content:write content:delete'))
    .access_token;
  readOnly = (await browser(server.auth).connect('content:read')).access_token;
  vi.unstubAllGlobals();
  vi.mocked(getAuth).mockReturnValue({ auth: server.auth, config: CONFIG });
});

afterEach(() => {
  vi.useRealTimers();
  vi.mocked(revalidateTag).mockClear();
});

describe.each(RESOURCES)('/api/v1/admin/%s', (resource, item, name, stale) => {
  const calls = (token: string | null) => [
    ['list', () => list(request('GET', token), at(resource))],
    ['get', () => getOne(request('GET', token), at(resource, ID))],
    ['create', () => POST(request('POST', token, item), at(resource))],
    ['update', () => PATCH(request('PATCH', token, {}), at(resource, ID))],
    ['delete', () => DELETE(request('DELETE', token), at(resource, ID))],
  ] as const;

  it.each(calls(null))('refuses to %s without a token', async (_name, call) => {
    const response = await call();

    expect(response.status).toBe(401);
    expect(response.headers.get('www-authenticate')).toContain('resource_metadata=');
    expect(await response.json()).toMatchObject({ error: { code: 'unauthorized' } });
  });

  it.each(['create', 'update', 'delete'])('refuses to %s with only content:read', async (verb) => {
    const call = calls(readOnly).find(([candidate]) => candidate === verb)?.[1];
    const response = await call?.();

    expect(response?.status).toBe(403);
    expect(await response?.json()).toMatchObject({ error: { code: 'forbidden' } });
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('creates, reads, edits and deletes, expiring what each write made stale', async () => {
    const created = await POST(request('POST', full, item), at(resource));
    const { id } = (await created.json()) as { id: string };

    expect(created.status).toBe(201);
    expect(created.headers.get('cache-control')).toBe('no-store');
    expect(vi.mocked(revalidateTag).mock.calls).toEqual(
      stale.map((tag) => [`content:${tag}`, { expire: 0 }]),
    );

    const edited = await PATCH(request('PATCH', full, { sortOrder: 7 }), at(resource, id));

    expect(await edited.json()).toMatchObject({ ...item, id, sortOrder: 7 });

    const listed = await list(request('GET', readOnly), at(resource));

    expect(await listed.json()).toMatchObject({ items: [{ id }] });

    const unconfirmed = await DELETE(request('DELETE', full), at(resource, id));

    expect(unconfirmed.status).toBe(409);

    const deleted = await DELETE(
      request('DELETE', full, undefined, `?confirm=${name}`),
      at(resource, id),
    );

    expect(deleted.status).toBe(200);
    expect((await getOne(request('GET', full), at(resource, id))).status).toBe(404);
  });
});

describe('the admin API', () => {
  const post = (body: unknown, resource = 'projects') =>
    POST(request('POST', full, body), at(resource));

  it('refuses a malformed and an expired token', async () => {
    expect((await list(request('GET', 'not-a-token'), at('projects'))).status).toBe(401);

    vi.useFakeTimers({ now: Date.now() + 16 * 60 * 1000, toFake: ['Date'] });

    expect((await list(request('GET', full), at('projects'))).status).toBe(401);
  });

  it('denies everything while sign-in is not configured (NFR-15)', async () => {
    vi.mocked(getAuth).mockReturnValueOnce(null);

    const response = await post({ slug: 'a', title: { 'en-US': 'A' } });

    expect(response.status).toBe(503);
  });

  it.each([
    ['a body that is not JSON', '{', 400, null],
    ['a misspelled field', { slug: 'a', title: { 'en-US': 'A' }, titel: 'x' }, 422, null],
    ['a missing required field', { slug: 'a' }, 422, 'title'],
    ['an unknown language', { slug: 'a', title: { 'en-US': 'A', fr: 'A' } }, 422, 'title'],
    ['asking to create it published', { slug: 'a', title: { 'en-US': 'A' }, isPublished: true }, 422, null],
    ['a sort order the column cannot hold', { slug: 'a', title: { 'en-US': 'A' }, sortOrder: 2 ** 40 }, 422, 'sortOrder'],
    ['a visual with a script (NFR-07)', { slug: 'a', title: { 'en-US': 'A' }, visualSvg: '<svg><script>x()</script></svg>' }, 422, 'visualSvg'],
    ['a visual with an event handler (NFR-07)', { slug: 'a', title: { 'en-US': 'A' }, visualSvg: '<svg onload="x()"></svg>' }, 422, 'visualSvg'],
  ])('refuses %s', async (_case, body, status, field) => {
    const response = await post(body);

    expect(response.status).toBe(status);
    expect(await response.json()).toMatchObject({ error: { field } });
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('answers 404 for a resource and an id that do not exist', async () => {
    expect((await post({}, 'constructor')).status).toBe(404);
    expect((await getOne(request('GET', full), at('projects', 'not-a-uuid'))).status).toBe(404);
  });
});

describe('/api/v1/admin/settings', () => {
  it('refuses to read without a token, and to edit with only content:read', async () => {
    expect((await getSettings(request('GET', null))).status).toBe(401);
    expect((await patchSettings(request('PATCH', null, {}))).status).toBe(401);
    expect((await patchSettings(request('PATCH', readOnly, {}))).status).toBe(403);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('keeps what is not sent, and expires both lists of the home page (FR-42, FR-50)', async () => {
    const edited = await patchSettings(request('PATCH', full, { featuredProjectsLimit: 6 }));
    const expected = { featuredProjectsLimit: 6, timelinePageSize: 4 };

    expect(await edited.json()).toEqual(expected);
    expect(vi.mocked(revalidateTag).mock.calls).toEqual([
      ['content:projects', { expire: 0 }],
      ['content:timeline', { expire: 0 }],
    ]);
    expect(await (await getSettings(request('GET', readOnly))).json()).toEqual(expected);
  });

  it.each([
    ['a number out of range', { timelinePageSize: 51 }, 'timelinePageSize'],
    ['a number in quotes', { featuredProjectsLimit: '3' }, 'featuredProjectsLimit'],
    ['a misspelled setting', { pageSize: 3 }, null],
  ])('refuses %s', async (_case, body, field) => {
    const response = await patchSettings(request('PATCH', full, body));

    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({ error: { field } });
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});

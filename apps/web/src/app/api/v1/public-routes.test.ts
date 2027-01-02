// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as content from '../../../lib/content/public-content';
import { GET as getProjectRoute } from './projects/[slug]/route';
import { GET as getProjects } from './projects/route';
import { GET as getSkills } from './skills/route';
import { GET as getTimelineRoute } from './timeline/route';

vi.mock('../../../lib/content/public-content', () => ({
  getProject: vi.fn(),
  getTimeline: vi.fn(),
  listFeaturedProjects: vi.fn(),
  listProjects: vi.fn(),
  listSkills: vi.fn(),
  listSocialLinks: vi.fn(),
}));

const request = (path: string) => new Request(`http://localhost/api/v1/${path}`);
const slug = (value: string) => ({ params: Promise.resolve({ slug: value }) });

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(content.listProjects).mockResolvedValue({ projects: [] });
  vi.mocked(content.listFeaturedProjects).mockResolvedValue({ projects: [] });
  vi.mocked(content.getTimeline).mockResolvedValue({ entries: [], total: 0 });
});

describe('the public API', () => {
  it('answers in en-US unless a locale is named', async () => {
    await getProjects(request('projects'));
    await getProjects(request('projects?locale=pt-BR'));

    expect(vi.mocked(content.listProjects).mock.calls).toEqual([['en-US'], ['pt-BR']]);
  });

  it('lists skills in the language asked for', async () => {
    await getSkills(request('skills?locale=pt-BR'));

    expect(content.listSkills).toHaveBeenCalledWith('pt-BR');
  });

  it('reads the featured list only when asked', async () => {
    await getProjects(request('projects?featured=true'));

    expect(content.listFeaturedProjects).toHaveBeenCalledWith('en-US');
    expect(content.listProjects).not.toHaveBeenCalled();
  });

  it('pages the timeline', async () => {
    await getTimelineRoute(request('timeline?limit=10&offset=20'));

    expect(content.getTimeline).toHaveBeenCalledWith('en-US', 10, 20);
  });

  it('leaves the page size to the settings unless one is asked for (FR-50)', async () => {
    await getTimelineRoute(request('timeline?offset=4'));

    expect(content.getTimeline).toHaveBeenCalledWith('en-US', null, 4);
  });

  it.each([
    ['locale', 'timeline?locale=pt'],
    ['limit', 'timeline?limit=0'],
    ['limit', 'timeline?limit=51'],
    ['limit', 'timeline?limit=abc'],
    ['offset', 'timeline?offset=-1'],
    ['offset', 'timeline?offset=1.5'],
  ])('answers 400 and names %s for %s', async (field, path) => {
    const response = await getTimelineRoute(request(path));

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: { code: 'bad_request', field } });
    expect(content.getTimeline).not.toHaveBeenCalled();
  });

  it('answers 404 for a slug that names nothing published (FR-27, FR-28)', async () => {
    vi.mocked(content.getProject).mockResolvedValue(null);

    const response = await getProjectRoute(request('projects/draft'), slug('draft'));

    expect(response.status).toBe(404);
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('asks browsers and CDNs to revalidate, because a write cannot reach them', async () => {
    const response = await getProjects(request('projects'));

    expect(response.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate');
  });

  it('hides what an unexpected failure said', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(content.listSkills).mockRejectedValue(new Error('connect ECONNREFUSED db.internal'));

    const response = await getSkills(request('skills'));

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain('db.internal');
  });
});

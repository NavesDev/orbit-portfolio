import { vi } from 'vitest';

/**
 * Answers `fetch` by path prefix. A body is a success, `null` a failure, and a
 * path that is not listed never answers.
 */
export function stubApi(answers: Readonly<Record<string, unknown>>) {
  const fetch = vi.fn((path: string): Promise<Response> => {
    const prefix = Object.keys(answers).find((candidate) => path.startsWith(candidate));

    if (prefix === undefined) {
      return new Promise(() => undefined);
    }

    const body = answers[prefix];

    return Promise.resolve(
      body === null ? new Response(null, { status: 500 }) : Response.json(body),
    );
  });

  vi.stubGlobal('fetch', fetch);

  return fetch;
}

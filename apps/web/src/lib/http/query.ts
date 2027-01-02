import { DEFAULT_LOCALE, isLocale, type Locale } from '@portfolio/core';

import { badRequest } from './api-error';

/**
 * Reads query parameters. A wrong value is an error rather than a default: a
 * caller that misspells a locale should learn it, not receive English.
 */
export function readLocale(request: Request): Locale {
  const value = read(request, 'locale') ?? DEFAULT_LOCALE;

  if (!isLocale(value)) {
    throw badRequest('locale', `"${value}" is not a locale this site publishes.`);
  }

  return value;
}

export function readFlag(request: Request, name: string): boolean {
  const value = read(request, name) ?? 'false';

  if (value !== 'true' && value !== 'false') {
    throw badRequest(name, `"${name}" must be true or false.`);
  }

  return value === 'true';
}

export function readInteger<Fallback extends number | null>(
  request: Request,
  name: string,
  range: { readonly fallback: Fallback; readonly min: number; readonly max: number },
): number | Fallback {
  const value = read(request, name);

  if (value === null) {
    return range.fallback;
  }

  const parsed = /^\d+$/.test(value) ? Number(value) : Number.NaN;

  if (!(parsed >= range.min && parsed <= range.max)) {
    throw badRequest(name, `"${name}" must be an integer from ${range.min} to ${range.max}.`);
  }

  return parsed;
}

function read(request: Request, name: string): string | null {
  return new URL(request.url).searchParams.get(name);
}

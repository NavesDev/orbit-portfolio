import type { Locale } from '@portfolio/core';
import { cookies, headers } from 'next/headers';

import { ACCEPT_LANGUAGE_HEADER } from '../http/headers';
import { LOCALE_COOKIE_NAME, readLocaleCookie } from './locale-cookie';
import { negotiateLocale } from './negotiate-locale';

/** The visitor's language on a page whose address carries none. */
export async function requestLocale(): Promise<Locale> {
  const chosen = readLocaleCookie((await cookies()).get(LOCALE_COOKIE_NAME)?.value);

  return chosen ?? negotiateLocale((await headers()).get(ACCEPT_LANGUAGE_HEADER));
}

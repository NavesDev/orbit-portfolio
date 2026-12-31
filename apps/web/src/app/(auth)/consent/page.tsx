import { headers } from 'next/headers';

import styles from '../../../components/auth/auth-page.module.css';
import { ConsentForm } from '../../../components/auth/consent-form';
import { getContent } from '../../../content';
import { getAuth } from '../../../lib/auth/auth';
import { readConsentRequest } from '../../../lib/auth/consent-request';
import { requestLocale } from '../../../lib/locale/request-locale';

type SearchParams = Record<string, string | string[] | undefined>;

export default async function ConsentPage({
  searchParams,
}: {
  readonly searchParams: Promise<SearchParams>;
}) {
  const content = getContent(await requestLocale()).auth;
  const configured = getAuth();
  const request =
    configured === null
      ? null
      : await readConsentRequest(configured, toQuery(await searchParams), await headers());

  if (request === null) {
    return <h1 className={styles.heading}>{content.expired}</h1>;
  }

  return (
    <>
      <h1 className={styles.heading}>
        {request.clientName} {content.consentHeading}
      </h1>
      <p className={styles.text}>{content.consentBody}</p>
      <ul className={styles.scopes}>
        {request.scopes.map((scope) => (
          <li key={scope}>{content.scopeLabels[scope]}</li>
        ))}
      </ul>
      <p className={styles.text}>
        {content.returnsTo} <span className={styles.host}>{request.returnHost}</span>.
      </p>
      {request.isLoopback ? <p className={styles.text}>{content.loopbackWarning}</p> : null}
      <ConsentForm content={content} />
    </>
  );
}

function toQuery(params: SearchParams): string {
  return new URLSearchParams(
    Object.entries(params).flatMap(([name, value]) =>
      [value ?? []].flat().map((entry): [string, string] => [name, entry]),
    ),
  ).toString();
}

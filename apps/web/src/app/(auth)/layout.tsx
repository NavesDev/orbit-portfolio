import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import styles from '../../components/auth/auth-page.module.css';
import { requestLocale } from '../../lib/locale/request-locale';
import '../../styles/tokens.css';
import '../../styles/globals.css';
import { interTight, newsreader } from '../fonts';

export const metadata: Metadata = {
  title: 'Davi Naves',
  robots: { index: false, follow: false },
};

/** The pages the author passes through to connect a client. They have no site navigation. */
export default async function AuthLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang={await requestLocale()} className={`${interTight.variable} ${newsreader.variable}`}>
      <body>
        <main className={styles.body}>
          <div className={styles.card}>{children}</div>
        </main>
      </body>
    </html>
  );
}

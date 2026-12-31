import styles from '../../../components/auth/auth-page.module.css';
import { SignInButton } from '../../../components/auth/sign-in-button';
import { getContent } from '../../../content';
import { requestLocale } from '../../../lib/locale/request-locale';

export default async function SignInPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ error?: string }>;
}) {
  const content = getContent(await requestLocale()).auth;
  const { error } = await searchParams;

  return (
    <>
      <h1 className={styles.heading}>{content.signInHeading}</h1>
      <p className={styles.text}>{error === undefined ? content.signInBody : content.notTheAuthor}</p>
      <SignInButton content={content} />
    </>
  );
}

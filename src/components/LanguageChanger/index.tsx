'use client';

import { usePathname, useRouter } from '@/i18n/navigation';
import { useSearchParams } from 'next/navigation';
import queryString from 'query-string';
// import { useTransition } from 'react';

import styles from './index.module.scss';
const LocaleSwitcherSelect = () => {
  const router = useRouter();
  const pathname = usePathname();
  // const params = useParams<{ local: string }>();
  // const searchParams = useSearchParams();
  const searchParams = useSearchParams();
  const search = searchParams ? new URLSearchParams(searchParams).toString() : '';
  const parsed = queryString.parse(search) as any;
  // const [ startTransition] = useTransition();

  const changeLanguage = (locale: string) => {
    // startTransition(() => {
    router.replace(
      {
        pathname,
        query: {
          ...parsed
        }
      },
      { locale }
    );
    // });
  };
  return (
    <div>
      <button
        className={styles.button}
        type='button'
        onClick={() => {
          changeLanguage('en');
        }}
      >
        en
      </button>
      <button
        className={styles.button}
        type='button'
        onClick={() => {
          changeLanguage('cn');
        }}
      >
        cn
      </button>
    </div>
  );
};
export default LocaleSwitcherSelect;

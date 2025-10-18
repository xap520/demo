import { routing } from '@/i18n/routing';

// import Content from './Content';

import { setRequestLocale } from 'next-intl/server';
// import { Link } from 'next-view-transitions';
import styles from './page.module.scss';

// import Link from 'next/link';

/* 
isr页面
*/
export const revalidate = 60; // 生成html间隔时间
export const dynamicParams = true; // or false, to 404 on unknown paths

/*
动态路由下，类似于getStaticPath
*/
export function generateStaticParams() {
  return routing.locales.map((locale: string) => ({ locale }));
}

const HomePage = async ({ params }: { params: Promise<{ locale: string }> }) => {
  const _params = await params;
  const { locale } = _params;
  // Enable static rendering

  setRequestLocale(locale);
  // const t = await getTranslations();
  console.log(_params, locale, 'bbbbbbbbbbbbbbbb');

  return (
    <div className={styles.container}>
      {/* <div>{t('chinese')}</div> */}
      {/* <div className={styles.venuesSection}>
        <VenuesList />
        <DiscountEntry />
      </div> */}
      {/* <div className={styles.gameTypeListSection}>
        <GameTypeList />
      </div> */}

      {/* <div className={styles.gameTypeContent}>
        <GameListContent data={[1, 2, 3, 4]} />
      </div> */}
    </div>
  );
};

export default HomePage;

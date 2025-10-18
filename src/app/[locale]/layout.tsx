// import './global.css';
// import Script from 'next/script';
// import ThemeProvider from '@/components/ThemeProvide';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
// import { getLocale, getMessages } from 'next-intl/server';
// import LanguageChanger from '@/components/LanguageChanger';
import { routing } from '@/i18n/routing';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';

import styles from './layout.module.scss';
/* 
生成head里meta及title标签
*/
export const metadata = {
  title: 'Nextjs15架构',
  description: '代码规范，代码格式化，提交前lint，启动，打包，部署，主题，国际化等',
  referrer: 'no-referrer'
};

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;

  params: Promise<{ locale: string }>;
}) {
  // const messages = await getMessages();
  // const locale = await getLocale();
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  return (
    <div className={styles.container}>
      <NextIntlClientProvider>
        {/* <LanguageChanger /> */}

        {children}
      </NextIntlClientProvider>
    </div>
  );
}

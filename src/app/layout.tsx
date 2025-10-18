import './global.css';
import 'antd-mobile/es/global';

import '@themeVariable/theme.scss';
import Script from 'next/script';
import localFont from 'next/font/local';
import LayoutContent from './layoutContent';
import styles from './layout.module.scss';
const PingFangSCRegular = localFont({
  src: '../fonts/PingFangSCRegular.ttf'
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  // interactiveWidget: 'resizes-visual', // 可以尝试添加这个新属性
};

export const revalidate = 60; // 生成html间隔时间
/* 
生成head里meta及title标签
*/
export const metadata = {
  title: 'Nextjs15架构',
  description: '代码规范，代码格式化，提交前lint，启动，打包，部署，主题，国际化等',
  referrer: 'no-referrer',
  manifest: '/manifest.json',
  keywords: ['op-bw', 'nextjs15'],

  icons: [
    { rel: 'apple-touch-icon', url: '/images/icons/icon-144.png' },
    { rel: 'icon', url: '/images/icons/icon-512.png' }
  ]
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning className={PingFangSCRegular.className}>
      <head>
        <link rel='manifest' href='/manifest.json' />

        <meta name='theme-color' content='#0070f3' />
        {/* 防止被缩放 */}
        <meta
          data-version={process.env.NEXT_PUBLIC_VERSION}
          name='viewport'
          content='maximum-scale=1.0 ,minimum-scale=1, initial-scale=1, width=device-width, shrink-to-fit=no, user-scalable=no, viewport-fit=cover'
        />
        <link rel='icon' href={`/images/${process.env.NEXT_PUBLIC_PLATFORM}.png`} />
        <Script
          strategy={'lazyOnload'}
          src='https://static.geetest.com/v4/gt4.js'
        ></Script>

        <Script id='theme-script' async strategy='beforeInteractive'>
          {` document.querySelector('html')?.setAttribute('data-theme', localStorage.theme || 'light');
`}
        </Script>
      </head>

      <body>
        <div className={styles.container}>
          <LayoutContent>{children}</LayoutContent>
        </div>
      </body>
    </html>
  );
}

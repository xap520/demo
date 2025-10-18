import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Match all pathnames except for
  // - … if they start with `/api`, `/trpc`, `/_next` or `/_vercel`
  // - … the ones containing a dot (e.g. `favicon.ico`)
  matcher: [
    '/((?!v1|v2|api|aes|_next|static|icon-|service-worker|workbox-|manifest|sw|favicon|.*\\..*).*)', // 排除所有带扩展名的文件
    '/' // service worker注册成功所需
  ]
};

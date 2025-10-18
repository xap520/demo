// import {notFound} from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';

export default async function CatchAllPage({
  params
}: {
  params: Promise<{ locale: string }>;
}) {
  const _params = await params;
  const { locale } = _params;
  setRequestLocale(locale);
  return <div>其余路由</div>;
}

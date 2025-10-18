// import i18nConfig from '@/i18nConfig';
import { routing } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale: string, index: number) => ({ locale, index }));
}
const BetRecordPage = () => {
  return <div>投注记录模块</div>;
};
export default BetRecordPage;

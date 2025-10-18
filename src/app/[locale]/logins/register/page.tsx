import { setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';
import RegisterForm from './components/RegisterForm';

export const metadata: Metadata = {
  title: '注册账号'
};

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <RegisterForm/>;
}



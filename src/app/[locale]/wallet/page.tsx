/**
 * 钱包页面
 * @description 钱包功能页面
 */

import { setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '钱包',
  description: '钱包管理页面',
};

export default async function WalletPage({ 
  params 
}: { 
  params: Promise<{ locale: string }> 
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div style={{ 
      padding: '20px', 
      textAlign: 'center',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <h1 style={{ fontSize: '24px', marginBottom: '20px' }}>钱包</h1>
      <p style={{ color: '#666' }}>钱包功能开发中...</p>
    </div>
  );
}
/**
 * 登录守卫组件
 * @description 检查用户登录状态，未登录则跳转到登录页
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { CHAT_TOKEN } from '@/constants/common/cacheKey';

interface LoginGuardProps {
  children: React.ReactNode;
}

// 不需要登录检查的页面
const PUBLIC_PATHS = [
  // todo
  '/logins',
  '/logins/register', 
  '/logins/forget',
  '/im-test',
  '/device-test',
  '/mine/share', // 分享页面去掉登录权限，支持Flutter跳转
];

// 检查是否已登录
const isLoggedIn = (): boolean => {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem(CHAT_TOKEN);
};

// 检查当前路径是否为公开页面
const isPublicPath = (pathname: string): boolean => {
  return PUBLIC_PATHS.some(path => pathname.startsWith(path));
};

const LoginGuard: React.FC<LoginGuardProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkLoginStatus = () => {
      // 如果是公开页面，直接显示
      if (isPublicPath(pathname)) {
        setIsChecking(false);
        return;
      }

      // 检查登录状态
      if (!isLoggedIn()) {
        console.log('用户未登录，跳转到登录页');
        router.replace('/logins');
        return;
      }

      // 已登录，显示页面
      setIsChecking(false);
    };

    checkLoginStatus();
  }, [pathname, router]);

  // 监听localStorage变化（跨标签页登录状态同步）
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === CHAT_TOKEN) {
        if (!e.newValue && !isPublicPath(pathname)) {
          // token被清除，跳转登录页
          console.log('Token被清除，跳转到登录页');
          router.replace('/logins');
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [pathname, router]);

  if (isChecking) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '16px',
        color: '#666'
      }} />
    );
  }

  return <>{children}</>;
};

export default LoginGuard;

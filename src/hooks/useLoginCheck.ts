/**
 * 登录状态检查Hook
 * @description 检查用户登录状态，已登录则跳转到第一个tab
 */

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CHAT_TOKEN } from '@/constants/common/cacheKey';

// 检查是否已登录
export const isLoggedIn = (): boolean => {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem(CHAT_TOKEN);
};

// 从localStorage获取client_type
export const getClientTypeFromStorage = (): number | null => {
  if (typeof window === 'undefined') return null;
  
  try {
    const loginInfo = localStorage.getItem('LOGIN_SITE_INFO');
    if (loginInfo) {
      const parsed = JSON.parse(loginInfo);
      return parsed.client_type ?? null;
    }
    return null;
  } catch (error) {
    console.warn('Failed to parse client_type:', error);
    return null;
  }
};

// 获取第一个tab路由
export const getFirstTabRoute = (clientType: number | null): string => {
  if (clientType === 0) {
    return '/wallet'; // 完整功能：钱包
  } else if (clientType === 1) {
    return '/message'; // 基础功能：消息
  }
  return '/message'; // 默认：消息
};

/**
 * 登录状态检查Hook
 * @param redirectPath 自定义跳转路径，不传则使用默认第一个tab
 */
export const useLoginCheck = (redirectPath?: string) => {
  const router = useRouter();

  useEffect(() => {
    if (isLoggedIn()) {
      const clientType = getClientTypeFromStorage();
      const targetPath = redirectPath || getFirstTabRoute(clientType);
      
      console.log('用户已登录，跳转到:', targetPath);
      router.replace(targetPath);
    }
  }, [router, redirectPath]);
};

export default useLoginCheck;

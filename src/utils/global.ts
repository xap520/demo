import { LOGIN_SITE_INFO, LOGIN_TOKEN, CHAT_TOKEN, CHAT_USER_ID } from '@/constants/common/cacheKey';

/* 
是否登录
*/
export const isLogin = () => {
  try {
    const infoStr = localStorage?.getItem(LOGIN_SITE_INFO);
    if (!infoStr) return false;
    return true;
  } catch (error) {
    console.error('isLogin error:', error);
    return false;
  }
};

export const isLoggedIn = (): boolean => {
  try {
    const loginToken = localStorage.getItem(LOGIN_TOKEN);
    const chatToken = localStorage.getItem(CHAT_TOKEN);
    const chatUserId = localStorage.getItem(CHAT_USER_ID);
    
    return !!(loginToken && chatToken && chatUserId);
  } catch (error) {
    console.error('检查登录状态失败:', error);
    return false;
  }
};

/**
 * 获取IM登录信息
 */
export const getIMLoginInfo = () => {
  try {
    return {
      loginToken: localStorage.getItem(LOGIN_TOKEN),
      chatToken: localStorage.getItem(CHAT_TOKEN),
      chatUserId: localStorage.getItem(CHAT_USER_ID),
    };
  } catch (error) {
    console.error('获取IM登录信息失败:', error);
    return {
      loginToken: null,
      chatToken: null,
      chatUserId: null,
    };
  }
};

/**
 * 清除IM登录信息
 */
export const clearIMLoginInfo = () => {
  try {
    localStorage.removeItem(LOGIN_TOKEN);
    localStorage.removeItem(CHAT_TOKEN);
    localStorage.removeItem(CHAT_USER_ID);
  } catch (error) {
    console.error('清除IM登录信息失败:', error);
  }
};

// 判断是否是嵌入到了Flutter
export const isInFlutter = (channelName = 'H5ToFlutter') => {
  if (typeof window === 'undefined') return false;
  const channel = (window as any)[channelName];
  return !!channel?.postMessage;
};
// 与Flutter交互到方法
export const sendToFlutter = (
  eventName: string,
  payload = {},
  channelName = 'H5ToFlutter'
) => {
  if (!isInFlutter(channelName)) {
    return false;
  }
  const message = {
    eventName,
    payload,
    meta: {
      timestamp: Date.now(),
      source: 'h5'
    }
  };
  try {
    (window as any)[channelName].postMessage(JSON.stringify(message));
    return true;
  } catch {
    return false;
  }
};

/**
 * 资源URL拼接：若传入相对路径且存在全局 baseUrl(aws_domain)，则拼接；否则原样返回
 */
export const buildResourceUrl = async (pathOrUrl: string): Promise<string> => {
  try {
    if (!pathOrUrl) return pathOrUrl;
    // 绝对URL直接返回
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    const { default: baseInfoStore } = await import('@/stores/baseInfo.store');
    if (!baseInfoStore.baseUrl) {
      await baseInfoStore.fetchBaseInfo();
    }
    const base = baseInfoStore.baseUrl?.replace(/\/$/, '') || '';
    const rel = pathOrUrl.replace(/^\//, '');
    return base ? `${base}/${rel}` : pathOrUrl;
  } catch {
    return pathOrUrl;
  }
};

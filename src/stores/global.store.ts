import { LOGIN_SITE_INFO, LOGIN_MEMBER_INFO, CHAT_TOKEN, CHAT_USER_ID,LOGIN_TOKEN } from '@/constants/common/cacheKey';
import { getUserInfoService } from '@/services/global.service';
import { makeAutoObservable } from 'mobx';

// import {getBetInfoService}
const initialData: {
  [random: string]: any;
} = {
  webSiteSettings: {}, // 站点设置
  gameListData: [] // 游戏类型
};
const globalStore = makeAutoObservable({
  data: initialData,
  getUserInfo: async () => {
    // 获取用户信息

    const _infos = localStorage[LOGIN_SITE_INFO];
    if (!_infos) {
      // 已经登陆
      const result = await getUserInfoService();
      if (result) {
        console.log(result, '用户信息');
      }
    }
  },
  handleTokenExpired: () => {
    console.warn('[GlobalStore] Token过期，跳转登录页');
    
    try {
      localStorage.removeItem(CHAT_TOKEN);
      localStorage.removeItem(CHAT_USER_ID);
      localStorage.removeItem(LOGIN_MEMBER_INFO);
      localStorage.removeItem(LOGIN_TOKEN);
    } catch (e) {
      console.warn('[GlobalStore] 清理本地存储失败:', e);
    }

    if (typeof window !== 'undefined') {
      window.location.href = '/logins';
    }
  }
});

export default globalStore;

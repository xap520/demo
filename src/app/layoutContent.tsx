'use client';
import ThemeProvider from '@/components/ThemeProvide';
import TabBar from '@/components/TabBar';
import LoginGuard from '@/components/LoginGuard';
import { SITE_SETTINGS_INFO } from '@/constants/common/cacheKey';
import { useEffect } from 'react';
import { getWebSiteSettingService } from '@/services/global.service';
import globalStore from '@/stores/global.store';
import { runInAction } from 'mobx';

import { unstableSetRender } from 'antd-mobile'; // Support since version ^5.40.0
import { createRoot } from 'react-dom/client';

/* 
antd-mobile 兼容react19
*/
unstableSetRender((node, container: any) => {
  container._reactRoot ||= createRoot(container);
  const root = container._reactRoot;
  root.render(node);
  return async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    root.unmount();
  };
});
export default ({
  children
}: {
  children: React.ReactNode;
}) => {
  /* 
  客户端更新站点设置数据
  */
  const getWebSiteSettings = async () => {
    const result = await getWebSiteSettingService();
    if (result) {
      runInAction(() => {
        globalStore.data.webSiteSettings = result; // 客户端更新store
      });
      localStorage[SITE_SETTINGS_INFO] = JSON.stringify(result);
    }
  };

  useEffect(() => {
    if (process.env.NODE_ENV === 'production') {
      globalStore.getUserInfo();
      getWebSiteSettings();
    }
  }, []);

  // 暂时不注入 SSR 初始数据，等有真实接口再开启

  return (
    <ThemeProvider
      themes={['light', 'dark']}
      attribute='data-theme'
      enableSystem={true}
      enableColorScheme={false}
      disableTransitionOnChange
    >
      <LoginGuard>
        <div style={{ 
          minHeight: '100vh',
          paddingBottom: 'max(env(safe-area-inset-bottom), constant(safe-area-inset-bottom))',
        }}>
          {children}
          <TabBar />
        </div>
      </LoginGuard>
    </ThemeProvider>
  );
};

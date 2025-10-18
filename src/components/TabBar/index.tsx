/**
 * TabBar 主组件
 * @description 底部导航栏组件，支持动态tab配置和安全距离处理
 */

'use client';

import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { observer } from 'mobx-react-lite';
import styles from './index.module.scss';
import { TabBarProps, TabItem } from './types';
import { getVisibleTabs, getDefaultTab } from './config';

const TabBar: React.FC<TabBarProps> = observer(({ 
  className = '', 
  onTabChange 
}) => {
  const router = useRouter();
  const pathname = usePathname();
  
  // 状态管理
  const [activeTab, setActiveTab] = useState<string>('');
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [clientType, setClientType] = useState<number | null>(null);
  
  // 获取可见的tabs
  const visibleTabs = useMemo(() => getVisibleTabs(clientType), [clientType]);
  
  // 检查当前路径是否应该显示TabBar（仅一级页面）
  const shouldShowTabBar = useCallback((path: string): boolean => {
    const segments = path.split('/').filter(Boolean);
    if (segments.length !== 1) return false; // 只有一级菜单才显示
    const top = `/${segments[0]}`;
    const topLevelRoutes = new Set(['/wallet', '/trade', '/message', '/contact', '/mine']);
    return topLevelRoutes.has(top);
  }, []);
  
  // 根据路径获取对应的tab
  const getTabFromPath = useCallback((path: string): string => {
    const tab = visibleTabs.find(tab => 
      path.startsWith(tab.route)
    );
    return tab?.key || getDefaultTab(clientType);
  }, [visibleTabs, clientType]);
  
  // 处理tab点击
  const handleTabClick = useCallback((tab: TabItem) => {
    if (activeTab === tab.key) return;
    
    setActiveTab(tab.key);
    router.push(tab.route);
    onTabChange?.(tab.key);
  }, [activeTab, router, onTabChange]);
  
  // 从localStorage获取client_type
  const getClientTypeFromStorage = useCallback((): number | null => {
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
  }, []);
  
  // 更新TabBar状态
  const updateTabBarState = useCallback(() => {
    const newClientType = getClientTypeFromStorage();
    const newIsVisible = shouldShowTabBar(pathname);
    const newActiveTab = newIsVisible ? getTabFromPath(pathname) : '';
    
    console.log('TabBar状态更新:', {
      pathname,
      newClientType,
      newIsVisible,
      newActiveTab,
      visibleTabsCount: visibleTabs.length
    });
    
    setClientType(newClientType);
    setIsVisible(newIsVisible);
    setActiveTab(newActiveTab);
  }, [pathname, shouldShowTabBar, getTabFromPath, getClientTypeFromStorage, visibleTabs.length]);
  
  // 初始化状态
  useEffect(() => {
    updateTabBarState();
  }, [updateTabBarState]);
  
  // 监听登录状态变化
  useEffect(() => {
    const handleStorageChange = () => {
      updateTabBarState();
    };
    
    const handleLoginStateChange = () => {
      updateTabBarState();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('loginStateChange', handleLoginStateChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('loginStateChange', handleLoginStateChange);
    };
  }, [updateTabBarState]);
  
  // 如果不显示TabBar，返回null
  console.log('TabBar渲染检查:', {
    isVisible,
    visibleTabsLength: visibleTabs.length,
    clientType,
    pathname
  });
  
  if (!isVisible || visibleTabs.length === 0) {
    console.log('TabBar不显示，原因:', {
      isVisible: !isVisible ? 'isVisible为false' : 'isVisible为true',
      visibleTabsLength: visibleTabs.length === 0 ? 'visibleTabs为空' : `visibleTabs有${visibleTabs.length}个`
    });
    return null;
  }
  
  return (
    <div className={`${styles.tabBar} ${className}`}>
      <div className={styles.tabContainer}>
        {visibleTabs.map((tab) => {
          const isActive = activeTab === tab.key;
          
          return (
            <div
              key={tab.key}
              className={styles.tabItem}
              onClick={() => handleTabClick(tab)}
              role="button"
              tabIndex={0}
              aria-label={`切换到${tab.label}页面`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleTabClick(tab);
                }
              }}
            >
              {/* 图标容器 */}
              <div className={styles.iconContainer}>
                <img
                  src={isActive ? tab.activeIcon : tab.icon}
                  alt={tab.label}
                  className={styles.tabIcon}
                  onError={() => {
                    console.warn(`Failed to load tab icon: ${isActive ? tab.activeIcon : tab.icon}`);
                  }}
                />
              </div>
              
              {/* 标签文字 - 已包含在图标中，暂时注释... */}
              {/* <span className={styles.tabLabel}>
                {tab.label}
              </span> */}
            </div>
          );
        })}
      </div>
    </div>
  );
});

// 设置显示名称
TabBar.displayName = 'TabBar';

export default TabBar;
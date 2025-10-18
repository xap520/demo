/**
 * TabBar 状态管理
 * @description 底部导航栏的全局状态管理
 */

import { makeAutoObservable, runInAction } from 'mobx';
import { TabBarState, ClientType } from '@/components/TabBar/types';

class TabBarStore {
  // 状态
  state: TabBarState = {
    activeTab: '',
    isVisible: false,
    clientType: null,
  };

  constructor() {
    makeAutoObservable(this);
    this.initializeState();
  }

  // 初始化状态
  private initializeState() {
    if (typeof window !== 'undefined') {
      this.loadClientType();
      this.updateVisibility();
    }
  }

  // 加载客户端类型
  loadClientType() {
    try {
      const loginInfo = localStorage.getItem('LOGIN_SITE_INFO');
      if (loginInfo) {
        const parsed = JSON.parse(loginInfo);
        const clientType = parsed.client_type ?? null;
        
        runInAction(() => {
          this.state.clientType = clientType;
        });
      }
    } catch (error) {
      console.warn('Failed to load client_type:', error);
      runInAction(() => {
        this.state.clientType = null;
      });
    }
  }

  // 更新可见性
  updateVisibility() {
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname;
      const isVisible = this.shouldShowTabBar(pathname);
      
      runInAction(() => {
        this.state.isVisible = isVisible;
      });
    }
  }

  // 检查是否应该显示TabBar
  private shouldShowTabBar(path: string): boolean {
    const hiddenPaths = [
      // todo
      '/logins',
      '/logins/register', 
      '/logins/forget',
      '/settings',
      '/im-test',
      '/device-test',
    ];
    
    return !hiddenPaths.some(hiddenPath => 
      path.startsWith(hiddenPath)
    );
  }

  // 设置激活的tab
  setActiveTab(tabKey: string) {
    runInAction(() => {
      this.state.activeTab = tabKey;
    });
  }

  // 设置可见性
  setVisibility(isVisible: boolean) {
    runInAction(() => {
      this.state.isVisible = isVisible;
    });
  }

  // 设置客户端类型
  setClientType(clientType: number | null) {
    runInAction(() => {
      this.state.clientType = clientType;
    });
  }

  // 重置状态
  reset() {
    runInAction(() => {
      this.state = {
        activeTab: '',
        isVisible: false,
        clientType: null,
      };
    });
  }

  // 获取当前状态
  getCurrentState(): TabBarState {
    return { ...this.state };
  }

  // 检查是否已登录
  get isLoggedIn(): boolean {
    return this.state.clientType !== null;
  }

  // 检查是否应该显示完整功能
  get shouldShowFullFeatures(): boolean {
    return this.state.clientType === ClientType.FULL_FEATURES;
  }

  // 检查是否应该显示基础功能
  get shouldShowBasicFeatures(): boolean {
    return this.state.clientType === ClientType.BASIC_FEATURES;
  }
}

// 创建单例实例
const tabBarStore = new TabBarStore();

export default tabBarStore;

/**
 * TabBar 类型定义
 * @description 底部导航栏相关的类型定义
 */
/* eslint-disable no-unused-vars */

// TabBar 配置项
export interface TabItem {
  key: string;
  label: string;
  icon: string;
  activeIcon: string;
  route: string;
  clientTypes: number[]; // 支持此tab的client_type数组
}

// TabBar 配置
export interface TabBarConfig {
  tabs: TabItem[];
  defaultTab: string;
}

// TabBar 状态
export interface TabBarState {
  activeTab: string;
  isVisible: boolean;
  clientType: number | null;
}

// TabBar 属性
export interface TabBarProps {
  className?: string;
  onTabChange?: (tabKey: string) => void;
}

// 客户端类型枚举
export enum ClientType {
  FULL_FEATURES = 0, // 完整功能（5个tab）
  BASIC_FEATURES = 1, // 基础功能（3个tab）
}

// Tab 键值枚举
export enum TabKey {
  WALLET = 'wallet',
  TRADE = 'trade', 
  MESSAGE = 'message',
  CONTACT = 'contact',
  MINE = 'mine',
}

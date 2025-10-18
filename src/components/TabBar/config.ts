/**
 * TabBar 配置文件
 * @description 底部导航栏的配置数据
 */

import { TabItem, TabBarConfig, ClientType, TabKey } from './types';

// 导入图标资源
import walletIcon from '@/images/ucoin/tabBar/wallet.png';
import walletActiveIcon from '@/images/ucoin/tabBar/wallet_active.png';
import tradeIcon from '@/images/ucoin/tabBar/trade.png';
import tradeActiveIcon from '@/images/ucoin/tabBar/trade_active.png';
import messageIcon from '@/images/ucoin/tabBar/message.png';
import messageActiveIcon from '@/images/ucoin/tabBar/message_active.png';
import contactIcon from '@/images/ucoin/tabBar/contact.png';
import contactActiveIcon from '@/images/ucoin/tabBar/contact_active.png';
import mineIcon from '@/images/ucoin/tabBar/mine.png';
import mineActiveIcon from '@/images/ucoin/tabBar/mine_active.png';

// Tab 配置数据
const tabItems: TabItem[] = [
  {
    key: TabKey.WALLET,
    label: '钱包',
    icon: walletIcon,
    activeIcon: walletActiveIcon,
    route: '/wallet',
    clientTypes: [ClientType.FULL_FEATURES],
  },
  {
    key: TabKey.TRADE,
    label: '交易',
    icon: tradeIcon,
    activeIcon: tradeActiveIcon,
    route: '/trade',
    clientTypes: [ClientType.FULL_FEATURES],
  },
  {
    key: TabKey.MESSAGE,
    label: '消息',
    icon: messageIcon,
    activeIcon: messageActiveIcon,
    route: '/message',
    clientTypes: [ClientType.FULL_FEATURES, ClientType.BASIC_FEATURES],
  },
  {
    key: TabKey.CONTACT,
    label: '通讯录',
    icon: contactIcon,
    activeIcon: contactActiveIcon,
    route: '/contact',
    clientTypes: [ClientType.FULL_FEATURES, ClientType.BASIC_FEATURES],
  },
  {
    key: TabKey.MINE,
    label: '我的',
    icon: mineIcon,
    activeIcon: mineActiveIcon,
    route: '/mine',
    clientTypes: [ClientType.FULL_FEATURES, ClientType.BASIC_FEATURES],
  },
];

// TabBar 配置
export const tabBarConfig: TabBarConfig = {
  tabs: tabItems,
  defaultTab: TabKey.WALLET, // 默认选中钱包（完整功能）或消息（基础功能）
};

// 根据客户端类型获取可见的tabs
export const getVisibleTabs = (clientType: number | null): TabItem[] => {
  if (clientType === null) return [];
  
  return tabItems.filter(tab => 
    tab.clientTypes.includes(clientType)
  );
};

// 获取默认tab（根据客户端类型）
export const getDefaultTab = (clientType: number | null): string => {
  const visibleTabs = getVisibleTabs(clientType);
  return visibleTabs.length > 0 ? visibleTabs[0].key : TabKey.MINE;
};

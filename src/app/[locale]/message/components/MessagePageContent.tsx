'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/app/components/Header';
import AddFriendMenu from './AddFriendMenu';
import styles from './MessagePageContent.module.scss';
import addIcon from '@/images/ucoin/mesaage/add.png';
import defaultAvatar from '@/images/ucoin/user.png';
import SearchBar from '@/components/SearchBar';
import { formatConversationTime, processIMTimestamp } from '@/utils/chat';
// import { buildResourceUrl } from '@/utils/global';

interface MessageItemData {
  id: string;
  type: 'system' | 'official' | 'user' | 'group';
  name: string;
  avatar: string;
  lastMessage: string;
  timestamp: number;
  unreadCount: number;
  isPinned: boolean;
  isOfficial?: boolean;
  isMuted: boolean;
}

const MessagePageContent: React.FC = () => {
  const router = useRouter();
  const [messages, setMessages] = useState<MessageItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchValue, setSearchValue] = useState('');
  const [showAddMenu, setShowAddMenu] = useState(false);
  const addButtonRef = useRef<HTMLDivElement>(null);

  const handleActionMenu = () => {
    if (addButtonRef.current) {
      addButtonRef.current.getBoundingClientRect();
      setShowAddMenu(true);
    }
  };

  // 处理消息项点击，跳转到聊天/群聊页面
  const handleMessageClick = (message: MessageItemData) => {
    console.log('【消息页面】点击消息项:', message);
    
    // 系统消息不跳转
    if (message.type === 'system') {
      console.log('【消息页面】系统消息，不跳转');
      return;
    }
    
    // 构建聊天/群聊页面URL
    const chatUrl = message.type === 'group'
      ? `/chat/group/${message.id}`
      : `/chat/${message.id}?nickname=${encodeURIComponent(message.name)}&avatar=${encodeURIComponent(message.avatar || '')}`;
    console.log('【消息页面】跳转到聊天页面:', chatUrl);
    
    router.push(chatUrl);
  };

  const handleCloseMenu = () => {
    setShowAddMenu(false);
  };

  // const handleFriendRequests = () => {
  //   console.log('跳转到好友申请页面');
  //   if (typeof window !== 'undefined') {
  //     window.location.href = '/friend-requests';
  //   }
  // };

  // 使用统一工具函数格式化会话时间
  const formatTime = (timestamp: number): string => {
    return formatConversationTime(processIMTimestamp(timestamp));
  };

  // 转换腾讯IM SDK会话数据为消息格式
  const convertConversationsToMessages = async (conversations: any[]): Promise<MessageItemData[]> => {
    // 预先获取baseInfo，避免竞态条件
    const { default: baseInfoStore } = await import('@/stores/baseInfo.store');
    if (!baseInfoStore.baseUrl) {
      await baseInfoStore.fetchBaseInfo();
    }
    console.log('🔧 预先获取baseInfo:', {
      baseUrl: baseInfoStore.baseUrl,
      hasBaseUrl: !!baseInfoStore.baseUrl
    });
    
  const convertedMessages = await Promise.all(conversations.map(async (conv: any, index: number) => {
      console.log(`📝 转换会话 ${index + 1}:`, conv);
      
    const isGroup = (conv.type === 'GROUP') || String(conv.conversationID || '').startsWith('GROUP');
    const conversationID: string = conv.conversationID || '';

      // 解析最后一条消息
      let lastMessage = '';
      try {
        if (conv.lastMessage && conv.lastMessage.type) {
          const msg = conv.lastMessage;
          console.log('💬 最后一条消息:', msg);
          
          // 根据腾讯IM SDK的消息类型解析
          if (msg.type === 'TIMTextElem') {
            lastMessage = msg.payload?.text || '';
          } else if (msg.type === 'TIMImageElem') {
            lastMessage = '[图片]';
          } else if (msg.type === 'TIMSoundElem') {
            lastMessage = '[语音]';
          } else if (msg.type === 'TIMVideoFileElem') {
            lastMessage = '[视频]';
          } else if (msg.type === 'TIMFileElem') {
            lastMessage = '[文件]';
          } else if (msg.type) {
            lastMessage = '[其他消息]';
          }
          // 如果msg.type为null或undefined，lastMessage保持为空字符串
        }
      } catch (e) {
        console.error('❌ 解析最后一条消息失败:', e);
        lastMessage = '';
      }
      // 调试时间戳处理
      const originalTime = conv.lastMessage?.lastTime;
      const processedTime = processIMTimestamp(conv.lastMessage?.lastTime);
      console.log(`📅 会话 ${index + 1} 时间处理:`, {
        conversationID,
        originalLastTime: originalTime,
        processedTime: processedTime,
        finalTimestamp: processedTime || Date.now(),
        dateString: new Date(processedTime || Date.now()).toLocaleString()
      });
      
    // 处理头像URL（群聊走 groupProfile，单聊走 userProfile）
    const originalAvatar = isGroup ? (conv.groupProfile?.faceUrl || conv.groupProfile?.avatar || '') : (conv.userProfile?.avatar || '');
      let processedAvatar = originalAvatar;
      
      if (originalAvatar && !originalAvatar.startsWith('http')) {
        // 使用已经获取到的baseInfoStore
        const base = baseInfoStore.baseUrl?.replace(/\/$/, '') || '';
        if (base) {
          const rel = originalAvatar.replace(/^\//, '');
          processedAvatar = `${base}/${rel}`;
        }
      }
      
      console.log(`🖼️ 会话 ${index + 1} 头像处理:`, {
      conversationID,
        originalAvatar: originalAvatar,
        processedAvatar: processedAvatar,
        baseUrl: baseInfoStore.baseUrl
      });
      
    // 组装显示名称（群聊优先 groupProfile.name）
    const displayName = isGroup
      ? (conv.groupProfile?.name || conv.groupProfile?.groupName || '群聊')
      : (conv.remark || conv.userProfile?.nick || conv.userID || '未知用户');

    // 导航ID：群聊使用去掉前缀的 groupId（或从 conversationID 截取），单聊使用对方 userID
    let navId = '';
    if (isGroup) {
      const fromConv = conversationID.startsWith('GROUP') ? conversationID.replace(/^GROUP/, '') : conversationID;
      navId = conv.groupProfile?.groupID || conv.groupProfile?.groupId || fromConv || `group-${index}`;
    } else {
      navId = conv.userID || (conversationID.startsWith('C2C') ? conversationID.replace(/^C2C/, '') : conversationID) || `user-${index}`;
    }

    return {
      id: navId,
      type: (isGroup ? 'group' : 'user') as 'system' | 'official' | 'user' | 'group',
      name: displayName,
      avatar: processedAvatar,
        lastMessage,
        timestamp: processedTime || Date.now(),
        unreadCount: conv.unreadCount || 0,
        isPinned: conv.isPinned || false,
        isOfficial: false, // 暂时没有官方标识
        isMuted: false, // 腾讯IM SDK需要单独处理免打扰
      };
    }));
    
    return convertedMessages;
  };

  // 获取腾讯IM SDK会话列表数据
  const fetchConversations = async () => {
    try {
      console.log('🚀 开始获取腾讯IM SDK会话列表数据...');
      
      // 导入imStore
      const { default: imStore } = await import('@/stores/im.store');
      
      // 确保IM状态正常（统一的状态检查）
      const isReady = await imStore.ensureIMReady();
      if (!isReady) {
        console.log('❌ IM状态异常，无法获取会话列表');
        setLoading(false);
        return;
      }
      
      // 获取会话列表
      const conversations = await imStore.getConversationList();
      console.log('📋 腾讯IM SDK原始会话数据:', conversations);
      
      // 转换数据并设置到状态
      const convertedMessages = await convertConversationsToMessages(conversations);
      console.log('🔄 转换后的消息数据:', convertedMessages);
      
      setMessages(convertedMessages);
      setLoading(false);
      
    } catch (error) {
      console.error('❌ 获取腾讯IM SDK会话列表失败:', error);
      
      // todo 暂时用于测试样式 显示错误提示
      const errorData: MessageItemData[] = [
        {
          id: 'im-error',
          type: 'system',
          name: 'IM服务提示',
          avatar:
            'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjQiIGN5PSIyNCIgcj0iMjQiIGZpbGw9IiNmZjY2MDAiLz4KPHBhdGggZD0iTTI0IDEyTDI0IDI0TTI0IDMySDI0WiIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPC9zdmc+Cg==',
          lastMessage: 'IM服务暂时不可用，请重新登录后使用',
          timestamp: Date.now(),
          unreadCount: 0,
          isPinned: true,
          isMuted: false,
        },
      ];
      setMessages(errorData);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
    
    // 监听未读消息总数变化事件
    const handleUnreadCountChanged = (event: CustomEvent) => {
      console.log('【消息页面】未读消息总数变化:', event.detail);
      // 重新获取会话列表以更新未读数
      fetchConversations();
    };
    
    window.addEventListener('imUnreadCountChanged', handleUnreadCountChanged as EventListener);
    
    return () => {
      window.removeEventListener('imUnreadCountChanged', handleUnreadCountChanged as EventListener);
    };
  }, []);

  // 分离置顶和普通消息
  const pinnedMessages = messages.filter(msg => msg.isPinned);
  const normalMessages = messages.filter(msg => !msg.isPinned);

  return (
    <div className={styles.wrapper}>
      <Header
        title="消息"
        showBack={false}
        left={null}
        right={
          <div className={styles.headerRight}>
            <div
              ref={addButtonRef}
              className={styles.actionButton}
              onClick={handleActionMenu}
              title="添加好友"
            >
              <img src={addIcon} alt="添加好友" className={styles.addIconImg} />
            </div>
          </div>
        }
      />

      <div className={styles.searchContainer}>
        <SearchBar value={searchValue} onChange={setSearchValue} placeholder="搜索" />
      </div>

      <div className={styles.content}>
        {loading ? (
          <div className={styles.loadingContainer}>
            <div className={styles.loadingText}>加载中...</div>
          </div>
        ) : (
          <>
            {pinnedMessages.length > 0 && (
              <div className={styles.list}>
                {pinnedMessages.map((message) => (
                  <div key={message.id} className={styles.item} onClick={() => handleMessageClick(message)}>
                    <div className={styles.itemAvatar}>
                      <div className={styles.avatarWrap}>
                        <img 
                          src={message.avatar || defaultAvatar} 
                          alt={message.name}
                          className={styles.avatarImg}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).onerror = null;
                            (e.currentTarget as HTMLImageElement).src = defaultAvatar;
                          }}
                        />
                        {message.unreadCount > 0 && (
                          <div className={styles.unreadBadge}>{message.unreadCount}</div>
                        )}
                      </div>
                    </div>
                    <div className={styles.itemMain}>
                      <div className={styles.itemName}>
                        {message.name}
                        {message.isOfficial && (
                          <span className={styles.officialBadge}>官方认证</span>
                        )}
                      </div>
                      <div className={styles.itemMsg}>
                        {message.lastMessage}
                      </div>
                    </div>
                    <div className={styles.itemMeta}>
                      <div className={styles.itemTime}>
                        {formatTime(message.timestamp)}
                      </div>
                      {message.unreadCount > 0 && (
                        <div className={styles.itemUnread}>
                          {message.unreadCount}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className={styles.list}>
              {normalMessages.map((message) => (
                <div key={message.id} className={styles.item} onClick={() => handleMessageClick(message)}>
                  <div className={styles.itemAvatar}>
                    <div className={styles.avatarWrap}>
                      <img 
                        src={message.avatar || defaultAvatar} 
                        alt={message.name}
                        className={styles.avatarImg}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).onerror = null;
                          (e.currentTarget as HTMLImageElement).src = defaultAvatar;
                        }}
                      />
                      {message.unreadCount > 0 && (
                        <div className={styles.unreadBadge}>{message.unreadCount}</div>
                      )}
                    </div>
                  </div>
                  <div className={styles.itemMain}>
                    <div className={styles.itemName}>
                      {message.name}
                    </div>
                    <div className={styles.itemMsg}>
                      {message.lastMessage}
                    </div>
                  </div>
                  <div className={styles.itemMeta}>
                    <div className={styles.itemTime}>
                      {formatTime(message.timestamp)}
                    </div>
                    {/* 未读数移动到头像左上角显示 */}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* 添加好友菜单 */}
      <AddFriendMenu
        visible={showAddMenu}
        onClose={handleCloseMenu}
        position={{
          top: addButtonRef.current
            ? addButtonRef.current.getBoundingClientRect().bottom + 8
            : 0,
          right: addButtonRef.current
            ? window.innerWidth - addButtonRef.current.getBoundingClientRect().right
            : 12,
        }}
      />
    </div>
  );
};

export default MessagePageContent;

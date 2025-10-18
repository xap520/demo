'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Header from '@/app/components/Header';
import styles from '../../[userId]/ChatPage.module.scss';
import { type MessageItem, convertIMMessageToChatMessage, formatChatTime } from '@/utils/chat';
import { buildResourceUrl } from '@/utils/global';
import defaultAvatar from '@/images/ucoin/user.png';
import emojiIcon from '@/images/ucoin/chat/emoji.png';
import circleAddIcon from '@/images/ucoin/chat/circle_add.png';

const GroupChatPage: React.FC = () => {
  const params = useParams();
  const groupId = params.groupId as string;

  const [groupName, setGroupName] = useState<string>('群聊');
  const [groupProfile, setGroupProfile] = useState<any>(null);
  const [userRole, setUserRole] = useState<'owner' | 'admin' | 'member' | null>(null);
  const [groupMembers, setGroupMembers] = useState<any[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [myAvatar, setMyAvatar] = useState<string>('');
  const [inputText, setInputText] = useState('');
  const [, setShowMoreOptions] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => endRef.current?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => { scrollToBottom(); }, [messages]);

  // 页面可见性变化时重新加载历史记录
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && groupProfile) {
        console.log('【群聊】页面重新可见，重新加载历史记录');
        // 重新加载历史记录
        const loadHistory = async () => {
          try {
            const { default: imStore } = await import('@/stores/im.store');
            const ready = await imStore.ensureIMReady();
            if (!ready) return;
            
            const conversationID = `GROUP${groupId}`;
            const list = await imStore.getChatHistory(conversationID, 50);
            
            const converted: MessageItem[] = list
              .map((msg: any) => {
                const isFromMe = msg.from === imStore.state.userId;
                const nickname = isFromMe ? '我' : (msg.nick || msg.nickname || '成员');
                return convertIMMessageToChatMessage(msg, isFromMe, '', nickname, msg.from);
              })
              .filter((m: any) => (m.type !== 'text') || (String(m.content || '').trim().length > 0))
              .sort((a: any, b: any) => a.timestamp - b.timestamp);
            
            setMessages(converted);
          } catch (e) {
            console.error('【群聊】重新加载历史失败:', e);
          }
        };
        loadHistory();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [groupId, groupProfile]);

  // 获取当前用户头像
  useEffect(() => {
    const getCurrentUserAvatar = async () => {
      try {
        const loginInfo = localStorage.getItem('LOGIN_SITE_INFO');
        if (loginInfo) {
          const parsed = JSON.parse(loginInfo);
          if (parsed?.user_info?.face_url) {
            const avatarUrl = await buildResourceUrl(parsed.user_info.face_url);
            setMyAvatar(avatarUrl);
          }
        }
      } catch {}
    };
    getCurrentUserAvatar();
  }, []);

  // 拉取群资料以获取群名称和用户角色
  useEffect(() => {
    const loadGroupProfile = async () => {
      try {
        const { default: imStore } = await import('@/stores/im.store');
        const ready = await imStore.ensureIMReady();
        if (!ready) return;

        // 获取群组详细信息
        const profile = await imStore.getGroupProfile(groupId);
        if (profile) {
          setGroupProfile(profile);
          setGroupName(profile.name);
        }

        // 获取用户角色
        const role = await imStore.getUserRoleInGroup(groupId);
        setUserRole(role);

        // 获取群成员列表
        const members = await imStore.getGroupMemberList(groupId);
        setGroupMembers(members);

        console.log('【群聊】群组资料:', profile);
        console.log('【群聊】用户角色:', role);
        console.log('【群聊】群成员列表:', members);
      } catch (e) {
        console.error('【群聊】加载群组资料失败:', e);
      }
    };
    loadGroupProfile();
  }, [groupId]);

  // 加载群聊历史 - 依赖于群组资料加载完成
  useEffect(() => {
    const loadHistory = async () => {
      // 等待群组资料加载完成
      if (!groupProfile) {
        console.log('【群聊】等待群组资料加载完成...');
        return;
      }

      try {
        const { default: imStore } = await import('@/stores/im.store');
        const ready = await imStore.ensureIMReady();
        if (!ready) {
          console.warn('【群聊】IM未就绪，无法加载历史');
          return;
        }
        
        // 群聊的conversationID格式
        const conversationID = `GROUP${groupId}`;
        console.log('【群聊】开始加载历史记录，conversationID:', conversationID);
        
        const list = await imStore.getChatHistory(conversationID, 50);
        console.log('【群聊】获取到历史记录数量:', list.length);
        console.log('【群聊】历史记录详情:', list);
        
        const converted: MessageItem[] = list
          .map((msg: any) => {
            const isFromMe = msg.from === imStore.state.userId;
            const nickname = isFromMe ? '我' : (msg.nick || msg.nickname || '成员');
            return convertIMMessageToChatMessage(msg, isFromMe, '', nickname, msg.from);
          })
          // 过滤空文本/无效内容，避免出现空白气泡
          .filter((m: any) => (m.type !== 'text') || (String(m.content || '').trim().length > 0))
          .sort((a: any, b: any) => a.timestamp - b.timestamp);
        
        console.log('【群聊】转换后的消息数量:', converted.length);
        setMessages(converted);
      } catch (e) { 
        console.error('【群聊】加载历史失败:', e); 
      }
    };
    
    loadHistory();
  }, [groupId, groupProfile]); // 依赖群组资料

  // 发送文本消息
  const handleSend = async () => {
    const content = inputText.trim();
    if (!content) return;
    setInputText('');
    setMessages(prev => [...prev, { id: Date.now().toString(), type: 'text', content, isFromMe: true, timestamp: Date.now(), avatar: '', nickname: '我' }]);
    try {
      const { default: imStore } = await import('@/stores/im.store');
      const ok = await imStore.ensureIMReady();
      if (!ok) return;
      await imStore.sendGroupMessage(groupId, content);
    } catch (e) { console.error('【群聊】发送失败:', e); }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  const toggleEmojiPicker = () => {
    setShowEmojiPicker(v => !v);
    setShowMoreOptions(false);
  };

  const handleEmojiSelect = (emoji: string) => {
    setInputText(prev => prev + emoji);
    inputRef.current?.focus();
  };

  // 渲染置顶消息和公告
  const renderPinnedContent = () => {
    if (!groupProfile) return null;

    const hasNotification = groupProfile.notification && groupProfile.notification.trim();
    const hasPinnedMessage = false; // TODO: 实现置顶消息功能

    // 如果没有置顶消息和公告，则不显示任何内容
    if (!hasNotification && !hasPinnedMessage) {
      return null;
    }

    return (
      <div className={styles.pinnedContent}>
        {/* 群公告 */}
        {hasNotification && (
          <div className={styles.groupNotification}>
            <div className={styles.notificationHeader}>
              <span className={styles.notificationTitle}>群公告</span>
              {(userRole === 'owner' || userRole === 'admin') && (
                <span className={styles.notificationAction}>移除</span>
              )}
            </div>
            <div className={styles.notificationContent}>
              {groupProfile.notification}
            </div>
          </div>
        )}

        {/* 置顶消息 */}
        {hasPinnedMessage && (
          <div className={styles.pinnedMessage}>
            <div className={styles.pinnedHeader}>
              <span className={styles.pinnedTitle}>置顶消息</span>
              {(userRole === 'owner' || userRole === 'admin') && (
                <span className={styles.pinnedAction}>移除置顶</span>
              )}
            </div>
            <div className={styles.pinnedContent}>
              {/* TODO: 显示置顶消息内容 */}
            </div>
          </div>
        )}
      </div>
    );
  };

  // 渲染系统消息（仅群主可见）
  const renderSystemMessages = () => {
    if (userRole !== 'owner') return null;

    // 使用群组创建时间，如果没有则使用当前时间
    let createTime = Date.now(); // 默认当前时间
    
    if (groupProfile?.createTime) {
      console.log('【群聊】群组创建时间原始值:', groupProfile.createTime);
      console.log('【群聊】群组创建时间类型:', typeof groupProfile.createTime);
      
      if (typeof groupProfile.createTime === 'number') {
        // 如果是数字，判断是秒还是毫秒
        if (groupProfile.createTime < 1000000000000) {
          // 小于1万亿，认为是秒级时间戳
          createTime = groupProfile.createTime * 1000;
        } else {
          // 大于等于1万亿，认为是毫秒级时间戳
          createTime = groupProfile.createTime;
        }
      } else if (typeof groupProfile.createTime === 'string') {
        // 如果是字符串，尝试解析
        const parsed = new Date(groupProfile.createTime).getTime();
        if (!isNaN(parsed)) {
          createTime = parsed;
        }
      }
      
      console.log('【群聊】解析后的创建时间:', createTime);
      console.log('【群聊】创建时间格式化后:', formatChatTime(createTime));
    } else {
      console.log('【群聊】没有群组创建时间，使用当前时间');
    }

    // 渲染成员加入的系统消息
    const renderMemberJoinMessages = () => {
      if (!groupMembers || groupMembers.length <= 1) return null;

      // 过滤掉群主（创建者）
      const otherMembers = groupMembers.filter(member => member.userID !== groupProfile?.owner);
      
      if (otherMembers.length === 0) return null;

      // 如果成员数量较少，显示所有成员
      if (otherMembers.length <= 3) {
        const memberNames = otherMembers.map(member => member.nick || member.userID).join('、');
        return (
          <div className={styles.systemMessage}>
            <span className={styles.systemTextSecondary}>{memberNames}</span>
            <span className={styles.systemTextSecondary}>加入了群组</span>
          </div>
        );
      } else {
        // 如果成员较多，显示部分成员 + 等
        const displayMembers = otherMembers.slice(0, 2);
        const memberNames = displayMembers.map(member => member.nick || member.userID).join('、');
        const remainingCount = otherMembers.length - 2;
        return (
          <div className={styles.systemMessage}>
            <span className={styles.systemTextSecondary}>{memberNames}</span>
            <span className={styles.systemTextSecondary}>等{remainingCount + 2}人</span>
            <span className={styles.systemTextSecondary}>加入了群组</span>
          </div>
        );
      }
    };

    return (
      <div className={styles.systemMessages}>
        <div className={styles.timeStamp}>{formatChatTime(createTime)}</div>
        <div className={styles.systemMessage}>
          <span className={styles.systemTextPrimary}>你</span>
          <span className={styles.systemTextSecondary}>创建了群聊</span>
        </div>
        {renderMemberJoinMessages()}
        {/* TODO: 后续接入管理员操作功能时，添加以下系统消息：
            - 设置管理员消息
            - 移除管理员消息
            - 其他群组管理操作消息
        */}
      </div>
    );
  };

  // 处理用户名点击
  const handleUserNameClick = (userId: string, nickname: string) => {
    // TODO: 导航到个人详情页面
    console.log('点击用户:', { userId, nickname });
  };

  // 构建群聊标题，包含群员人数
  const getGroupTitle = () => {
    if (!groupProfile) return groupName || '群聊';
    
    const memberCount = groupProfile.memberCount || 0;
    return `${groupName || '群聊'}(${memberCount})`;
  };

  return (
    <div className={styles.container}>
      <Header title={getGroupTitle()} />
      <div className={styles.headerBorder} />

      <div className={styles.messagesContainer}>
        {/* 置顶消息和公告区域 */}
        {renderPinnedContent()}

        {/* 系统消息区域（仅群主可见） */}
        {renderSystemMessages()}

        {/* 聊天消息 */}
        {messages.map((m, i) => (
          <div key={m.id}>
            {i === 0 || (m.timestamp - (messages[i-1]?.timestamp || 0)) > 5 * 60 * 1000 ? (
              <div className={styles.timeStamp}>{formatChatTime(m.timestamp)}</div>
            ) : null}
            <div className={`${styles.messageItem} ${m.isFromMe ? styles.fromMe : styles.fromOther}`}>
              {/* 对方消息：头像在左，内容在右（群内他人暂用占位头像）*/}
              {!m.isFromMe && (
                <>
                  <img
                    src={defaultAvatar}
                    alt={m.nickname || '成员'}
                    className={styles.avatar}
                    onError={(e) => (e.currentTarget.src = defaultAvatar)}
                  />
                  <div className={`${styles.messageContent} ${styles.otherMessage}`}>
                    {/* 群聊中显示发送者昵称 */}
                    <div className={styles.senderName} onClick={() => handleUserNameClick(m.senderId || '', m.nickname || '')}>
                      {m.nickname || '成员'}
                    </div>
                    {m.type === 'text' && <div className={styles.textMessage}>{m.content}</div>}
                  </div>
                </>
              )}

              {/* 我的消息：内容在左，头像在右 */}
              {m.isFromMe && (
                <>
                  <div className={`${styles.messageContent} ${styles.myMessage}`}>
                    {m.type === 'text' && <div className={styles.textMessage}>{m.content}</div>}
                  </div>
                  <img
                    src={myAvatar || defaultAvatar}
                    alt="我"
                    className={styles.avatar}
                    onError={(e) => (e.currentTarget.src = defaultAvatar)}
                  />
                </>
              )}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {/* 表情选择器 */}
      {showEmojiPicker && (
        <div className={styles.emojiPicker}>
          <div className={styles.emojiGrid}>
            {['😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇','🙂','🙃','😉','😌','😍','🥰','😘'].map((e, idx) => (
              <button key={idx} className={styles.emojiBtn} onClick={() => handleEmojiSelect(e)}>{e}</button>
            ))}
          </div>
          <div className={styles.emojiPagination}>
            <div className={styles.dot}></div>
            <div className={styles.dot}></div>
          </div>
        </div>
      )}

      {/* 输入区域（复用单聊UI） */}
      <div className={styles.inputArea}>
        <button className={styles.emojiInputBtn} onClick={toggleEmojiPicker}>
          <img src={emojiIcon} alt="表情" className={styles.icon24} />
        </button>
        <input
          ref={inputRef}
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="输入消息..."
          className={styles.textInput}
        />
        <button className={styles.photoBtn} onClick={() => setShowMoreOptions(v => !v)}>
          <img src={circleAddIcon} alt="多媒体" className={styles.icon24} />
        </button>
      </div>
    </div>
  );
};

export default GroupChatPage;



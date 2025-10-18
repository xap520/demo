'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams, useParams } from 'next/navigation';
import { 
  formatChatTime, 
  processIMTimestamp, 
  extractMessageContent, 
  convertIMMessageToChatMessage,
  type MessageItem
} from '@/utils/chat';
import { buildResourceUrl } from '@/utils/global';
import Header from '@/app/components/Header';
import styles from './ChatPage.module.scss';

// 默认头像
import defaultAvatar from '@/images/ucoin/mine/account.png';
// 更多按钮图标
import moreIcon from '@/images/ucoin/chat/more.png';
import emojiIcon from '@/images/ucoin/chat/emoji.png';
import circleAddIcon from '@/images/ucoin/chat/circle_add.png';

const ChatPage: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const userId = params.userId as string || '';
  const locale = (params as any)?.locale as string || '';
  const nickname = searchParams.get('nickname') || '用户昵称';
  const avatar = searchParams.get('avatar') || '';

  // 调试日志
  console.log('【聊天页面】页面参数:', {
    userId,
    nickname,
    avatar,
    params: params,
    searchParams: Object.fromEntries(searchParams.entries())
  });

  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [inputText, setInputText] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [myAvatar, setMyAvatar] = useState<string>('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 获取当前用户头像
  useEffect(() => {
    const getCurrentUserAvatar = async () => {
      try {
        const loginInfo = localStorage.getItem('LOGIN_SITE_INFO');
        if (loginInfo) {
          const parsed = JSON.parse(loginInfo);
          if (parsed.user_info && parsed.user_info.face_url) {
            const avatarUrl = await buildResourceUrl(parsed.user_info.face_url);
            setMyAvatar(avatarUrl);
            console.log('【聊天页面】获取到当前用户头像:', avatarUrl);
          }
        }
      } catch (error) {
        console.error('【聊天页面】获取当前用户头像失败:', error);
      }
    };
    
    getCurrentUserAvatar();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 页面加载时加载历史记录
  useEffect(() => {
    if (userId) {
      console.log('【聊天页面】页面加载，开始加载历史记录...');
      loadChatHistory();
    }
  }, [userId]);

  // 页面聚焦/可见性恢复时，自动校验IM并刷新历史
  useEffect(() => {
    const handleResume = async () => {
      try {
        const { default: imStore } = await import('@/stores/im.store');
        console.log('【聊天页面】页面恢复，开始确保IM状态...');
        const ready = await imStore.ensureIMReady();
        if (!ready) {
          console.warn('【聊天页面】IM未就绪，稍后重试加载历史');
          // 500ms后再尝试一次
          setTimeout(() => loadChatHistory(), 500);
          return;
        }
        await loadChatHistory();
      } catch (e) {
        console.error('【聊天页面】页面恢复处理失败:', e);
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        handleResume();
      }
    };

    window.addEventListener('focus', handleResume);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('focus', handleResume);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [userId]);

  // 监听IM消息接收事件
  useEffect(() => {
    const handleMessageReceived = (event: CustomEvent) => {
      console.log('【聊天页面】收到IM消息:', event.detail);
      const { messages: receivedMessages, eventType } = event.detail;
      
      if (eventType === 'MESSAGE_RECEIVED_EMPTY') {
        console.log('【聊天页面】收到空消息事件，忽略');
        return;
      }
      
      if (!receivedMessages || receivedMessages.length === 0) {
        console.log('【聊天页面】没有收到消息');
        return;
      }
      
      console.log('【聊天页面】收到消息数量:', receivedMessages.length);
      console.log('【聊天页面】消息详情:', receivedMessages);
      
      // 构建正确的会话ID用于消息过滤
      let conversationID = userId;
      if (!userId.startsWith('C2C')) {
        conversationID = `C2C${userId}`;
      }
      
      // 过滤出当前对话的消息
      const currentChatMessages = receivedMessages.filter((msg: any) => {
        console.log('【聊天页面】检查消息:', {
          msgId: msg.ID,
          conversationID: msg.conversationID,
          from: msg.from,
          to: msg.to,
          currentUserId: userId,
          expectedConversationID: conversationID,
          isC2C: msg.conversationID === conversationID,
          isFromTarget: msg.from === userId,
          isToTarget: msg.to === userId,
          payload: msg.payload,
          elements: msg.elements
        });
        
        // 检查消息是否属于当前对话
        return msg.conversationID === conversationID || 
               msg.from === userId || 
               msg.to === userId;
      });
      
      if (currentChatMessages.length > 0) {
        console.log('【聊天页面】当前对话的新消息:', currentChatMessages);
        
        // 将接收到的消息添加到消息列表
        const newMessages: MessageItem[] = currentChatMessages.map((msg: any) => {
          console.log('【聊天页面】解析消息:', {
            msgId: msg.ID,
            type: msg.type,
            payload: msg.payload,
            elements: msg.elements,
            extractedContent: extractMessageContent(msg),
            time: msg.time,
            from: msg.from
          });
          
          // 使用工具函数转换消息
          return convertIMMessageToChatMessage(msg, false, avatar, nickname);
        });
        
        setMessages(prev => [...prev, ...newMessages]);
        setTimeout(() => {
          scrollToBottom();
        }, 100);
      } else {
        console.log('【聊天页面】没有找到当前对话的消息');
      }
    };

    // 添加事件监听
    window.addEventListener('imMessageReceived', handleMessageReceived as EventListener);
    
    // 清理函数
    return () => {
      window.removeEventListener('imMessageReceived', handleMessageReceived as EventListener);
    };
  }, [userId, nickname, avatar]);

  // 处理返回
  const handleBack = () => {
    router.back();
  };

  // 加载聊天历史记录（带重试）
  const loadChatHistory = async () => {
    try {
      console.log('【聊天页面】开始加载聊天历史记录...');
      const { default: imStore } = await import('@/stores/im.store');
      
      // 确保IM状态正常
      let isReady = await imStore.ensureIMReady();
      if (!isReady) {
        // 增加最多3次重试，间隔递增
        for (let i = 1; i <= 3 && !isReady; i++) {
          console.warn(`【聊天页面】IM未就绪，第${i}次重试...`);
          await new Promise(r => setTimeout(r, 300 * i));
          isReady = await imStore.ensureIMReady();
        }
        if (!isReady) {
          console.error('【聊天页面】IM状态异常，无法加载历史记录');
          return;
        }
      }
      
      // 构建会话ID - 检查userId是否已经包含C2C前缀
      let conversationID = userId;
      if (!userId.startsWith('C2C')) {
        conversationID = `C2C${userId}`;
      }
      console.log('【聊天页面】原始userId:', userId);
      console.log('【聊天页面】构建的会话ID:', conversationID);
      
      // 获取历史记录
      const historyMessages = await imStore.getChatHistory(conversationID, 50);
      console.log('【聊天页面】获取到历史记录:', historyMessages);
      
      if (historyMessages.length > 0) {
        // 转换历史消息格式
        const formattedMessages: MessageItem[] = historyMessages.map((msg: any) => {
          console.log('【聊天页面】解析历史消息:', {
            msgId: msg.ID,
            type: msg.type,
            payload: msg.payload,
            text: msg.payload?.text,
            time: msg.time,
            from: msg.from,
            to: msg.to
          });
          
          // 判断消息是否来自当前用户
          const isFromMe = msg.from === imStore.state.userId;
          
          // 使用工具函数转换消息
          const chatMessage = convertIMMessageToChatMessage(msg, isFromMe, avatar, nickname);
          
          console.log('【聊天页面】转换后的消息:', {
            originalMsg: msg,
            convertedMessage: chatMessage,
            extractedContent: extractMessageContent(msg),
            processedTimestamp: processIMTimestamp(msg.time)
          });
          
          return chatMessage;
        });
        
        // 按时间排序（从旧到新）
        formattedMessages.sort((a, b) => a.timestamp - b.timestamp);
        
        console.log('【聊天页面】格式化后的历史消息:', formattedMessages);
        setMessages(formattedMessages);
        
        // 滚动到底部
        setTimeout(() => {
          scrollToBottom();
        }, 100);
      } else {
        console.log('【聊天页面】没有历史记录');
      }
      
      // 标记消息为已读
      console.log('【聊天页面】标记消息为已读...');
      const markReadSuccess = await imStore.setMessageRead(conversationID);
      if (markReadSuccess) {
        console.log('【聊天页面】消息已标记为已读');
      } else {
        console.error('【聊天页面】标记已读失败');
      }
      
    } catch (error) {
      console.error('【聊天页面】加载历史记录失败:', error);
    }
  };

  // 测试消息接收
//   const handleTestMessageReceive = () => {
//     console.log('【聊天页面】测试消息接收...');
    
//     // 模拟接收一条消息
//     const testMessage: MessageItem = {
//       id: 'test-' + Date.now(),
//       type: 'text',
//       content: '这是一条测试消息',
//       isFromMe: false,
//       timestamp: Date.now(),
//       avatar: avatar,
//       nickname: nickname
//     };
    
//     setMessages(prev => [...prev, testMessage]);
//     console.log('【聊天页面】测试消息已添加到消息列表');
//   };

  // 调试IM状态
//   const handleDebugIM = async () => {
//     try {
//       const { default: imStore } = await import('@/stores/im.store');
//       await imStore.debugIMStatus();
      
//       // 检查IM状态
//       const isReady = await imStore.ensureIMReady();
//       console.log('【聊天页面】IM状态检查结果:', isReady);
      
//       if (isReady) {
//         console.log('✅ 【聊天页面】IM状态正常，可以接收消息');
//       } else {
//         console.log('❌ 【聊天页面】IM状态异常，无法接收消息');
//       }
//     } catch (error) {
//       console.error('【聊天页面】调试IM状态失败:', error);
//     }
//   };

  // 发送文本消息
  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const messageContent = inputText.trim(); // 先保存消息内容
    const newMessage: MessageItem = {
      id: Date.now().toString(),
      type: 'text',
      content: messageContent,
      isFromMe: true,
      timestamp: Date.now(),
      avatar: '', // 当前用户头像，这里暂时留空
      nickname: '我'
    };

    setMessages(prev => [...prev, newMessage]);
    setInputText(''); // 清空输入框

    // 调用IM SDK发送消息
    try {
      const { default: imStore } = await import('@/stores/im.store');
      
      // 确保IM状态正常
      const isReady = await imStore.ensureIMReady();
      if (!isReady) {
        console.warn('IM状态异常，无法发送消息');
        return;
      }
      
      const success = await imStore.sendC2CMessage(userId, messageContent); // 使用保存的消息内容
      
      if (!success) {
        console.warn('消息发送失败');
        // 可以考虑添加错误提示
      } else {
        console.log('✅ 消息发送成功！');
      }
    } catch (error) {
      console.error('发送消息异常:', error);
    }
  };

  // 处理输入框回车
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  // 切换更多选项
//   const toggleMoreOptions = () => {
//     setShowMoreOptions(!showMoreOptions);
//     setShowEmojiPicker(false);
//   };

  // 切换表情选择器
  const toggleEmojiPicker = () => {
    setShowEmojiPicker(!showEmojiPicker);
    setShowMoreOptions(false);
  };

  // 选择表情
  const handleEmojiSelect = (emoji: string) => {
    setInputText(prev => prev + emoji);
    inputRef.current?.focus();
  };


  // 渲染消息项
  const renderMessage = (message: MessageItem, index: number) => {
    const prevMessage = index > 0 ? messages[index - 1] : null;
    const showTime = !prevMessage || 
      (message.timestamp - prevMessage.timestamp) > 5 * 60 * 1000; // 5分钟间隔显示时间

    return (
      <div key={message.id}>
        {showTime && (
          <div className={styles.timeStamp}>
            {formatChatTime(message.timestamp)}
          </div>
        )}
        
        <div className={`${styles.messageItem} ${message.isFromMe ? styles.fromMe : styles.fromOther}`}>
          {/* 对方消息：头像在左，内容在右 */}
          {!message.isFromMe && (
            <>
              <img 
                src={avatar || defaultAvatar} 
                alt={nickname}
                className={styles.avatar}
                onError={(e) => (e.currentTarget.src = defaultAvatar)}
              />
              <div className={`${styles.messageContent} ${styles.otherMessage}`}>
                {message.type === 'text' && (
                  <div className={styles.textMessage}>
                    {message.content}
                  </div>
                )}
                {message.type === 'image' && (
                  <div className={styles.imageMessage}>
                    <img src={message.content} alt="图片" />
                  </div>
                )}
                {message.type === 'video' && (
                  <div className={styles.videoMessage}>
                    <video src={message.content} />
                    <div className={styles.playIcon}>▶</div>
                  </div>
                )}
              </div>
            </>
          )}
          
          {/* 我的消息：内容在左，头像在右 */}
          {message.isFromMe && (
            <>
              <div className={`${styles.messageContent} ${styles.myMessage}`}>
                {message.type === 'text' && (
                  <div className={styles.textMessage}>
                    {message.content}
                  </div>
                )}
                {message.type === 'image' && (
                  <div className={styles.imageMessage}>
                    <img src={message.content} alt="图片" />
                  </div>
                )}
                {message.type === 'video' && (
                  <div className={styles.videoMessage}>
                    <video src={message.content} />
                    <div className={styles.playIcon}>▶</div>
                  </div>
                )}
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
    );
  };

  return (
    <div className={styles.container}>
      {/* 使用公共Header组件 */}
      <Header 
        title={nickname}
        right={
          <div className={styles.headerRight}>
            {/* <button className={styles.testBtn} onClick={handleTestMessageReceive} title="测试消息接收">
              🧪
            </button>
            <button className={styles.historyBtn} onClick={loadChatHistory} title="加载历史记录">
              📜
            </button>
            <button className={styles.debugBtn} onClick={handleDebugIM} title="调试IM状态">
              🔍
            </button> */}
            <img 
              src={moreIcon} 
              alt="更多" 
              className={styles.moreBtn}
              onClick={() => {
                try {
                  const loc = locale || '';
                  const path = loc ? `/${loc}/chat/${userId}/detail` : `/chat/${userId}/detail`;
                  const searchParams = new URLSearchParams();
                  if (nickname) searchParams.set('nickname', nickname);
                  if (avatar) searchParams.set('avatar', avatar);
                  const fullPath = searchParams.toString() ? `${path}?${searchParams.toString()}` : path;
                  router.push(fullPath);
                } catch {
                  setShowMoreOptions(!showMoreOptions);
                }
              }}
            />
          </div>
        }
        onBack={handleBack}
      />
      
      {/* Header下面的边框 */}
      <div className={styles.headerBorder} />

      {/* 消息列表 */}
      <div className={styles.messagesContainer}>
        {messages.map((message, index) => renderMessage(message, index))}
        <div ref={messagesEndRef} />
      </div>

      {/* 更多选项 */}
      {showMoreOptions && (
        <div className={styles.moreOptions}>
          <div className={styles.optionItem}>
            <img src={circleAddIcon} alt="照片" className={styles.optionIconImg} />
            <span>照片</span>
          </div>
          <div className={styles.optionItem}>
            <img src={circleAddIcon} alt="拍摄" className={styles.optionIconImg} />
            <span>拍摄</span>
          </div>
        </div>
      )}

      {/* 表情选择器 */}
      {showEmojiPicker && (
        <div className={styles.emojiPicker}>
          <div className={styles.emojiGrid}>
            {['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏'].map((emoji, index) => (
              <button 
                key={index} 
                className={styles.emojiBtn}
                onClick={() => handleEmojiSelect(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
          <div className={styles.emojiPagination}>
            <div className={styles.dot}></div>
            <div className={styles.dot}></div>
            <div className={styles.dot}></div>
            <div className={styles.dot}></div>
            <div className={styles.dot}></div>
          </div>
        </div>
      )}

      {/* 输入区域 */}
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
        {/* <button className={styles.photoBtn} onClick={toggleMoreOptions}> */}
        {/* todo 跳转到多媒体 */}
        <button className={styles.photoBtn} onClick={() => {}}>
          <img src={circleAddIcon} alt="多媒体" className={styles.icon24} />
        </button>
      </div>
    </div>
  );
};

export default ChatPage;

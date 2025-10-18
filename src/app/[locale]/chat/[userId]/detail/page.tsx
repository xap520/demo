'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Header from '@/app/components/Header';
import styles from './page.module.scss';
import defaultAvatar from '@/images/ucoin/user.png';
import rightIcon from '@/images/ucoin/mine/right.png';
import switchSwitched from '@/images/ucoin/chat/switch_switched.png';
import switchUnswitched from '@/images/ucoin/chat/switch_unswitched.png';
import { buildResourceUrl } from '@/utils/global';
import ConfirmDialog from '@/components/ConfirmDialog';
import imStore from '@/stores/im.store';

const ChatDetailPage: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const userId = params.userId as string;
  
  const [userAvatar, setUserAvatar] = useState<string>(defaultAvatar);
  const [showClearDialog, setShowClearDialog] = useState<boolean>(false);
  const [isClearing, setIsClearing] = useState<boolean>(false);

  const handleBack = () => router.back();

  useEffect(() => {
    // 从URL参数获取头像
    const avatar = searchParams.get('avatar');
    if (avatar) {
      buildResourceUrl(avatar).then(url => {
        setUserAvatar(url);
      });
    }
  }, [searchParams]);

  // 清空聊天记录
  const handleClearChatHistory = async () => {
    if (isClearing) return;
    
    setIsClearing(true);
    try {
      // 确保IM SDK就绪
      const isReady = await imStore.ensureIMReady();
      if (!isReady) {
        console.error('【清空聊天记录】IM SDK未就绪');
        return;
      }

      // 构建会话ID
      const conversationID = `C2C${userId}`;
      
      // 调用SDK清空消息
      const success = await imStore.clearHistoryMessage(conversationID);
      if (!success) {
        throw new Error('清空消息失败');
      }
      
      console.log('【清空聊天记录】成功');
      setShowClearDialog(false);
      
      // 可以添加成功提示
      // Toast.success('聊天记录已清空');
      
    } catch (error) {
      console.error('【清空聊天记录】失败:', error);
      // 可以添加错误提示
      // Toast.error('清空聊天记录失败');
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className={styles.container}>
      <Header title="聊天详情" onBack={handleBack} className={styles.whiteHeader} />
      {/* <div className={styles.headerBorder} /> */}

      <div className={styles.detailContainer}>
        {/* 第一块：头像 */}
        <div className={styles.section}>
          <div className={styles.detailItem}>
            <div className={styles.detailItemText}>头像</div>
            <img 
              src={userAvatar} 
              alt="头像" 
              className={styles.avatar}
              onError={() => setUserAvatar(defaultAvatar)}
            />
            <img src={rightIcon as unknown as string} alt="进入" className={styles.rightArrow} />
          </div>
        </div>

        {/* 第二块：中间功能区域 */}
        <div className={styles.section}>
          <div className={styles.detailItemWithArrow}>
            <div className={styles.detailItemText}>查看聊天记录</div>
            <img src={rightIcon as unknown as string} alt="进入" className={styles.rightArrow} />
          </div>
          <div className={styles.detailItemWithSwitch}>
            <span className={styles.detailItemText}>消息免打扰</span>
            <img src={switchSwitched as unknown as string} alt="开关" className={styles.switch} />
          </div>
          <div className={styles.detailItemWithSwitch}>
            <span className={styles.detailItemText}>置顶聊天</span>
            <img src={switchUnswitched as unknown as string} alt="开关" className={styles.switch} />
          </div>
          <div 
            className={styles.detailItemWithArrow}
            onClick={() => setShowClearDialog(true)}
          >
            <div className={styles.detailItemText}>清空聊天记录</div>
            <img src={rightIcon as unknown as string} alt="进入" className={styles.rightArrow} />
          </div>
        </div>

        {/* 第三块：投诉 */}
        <div className={styles.section}>
          <div className={styles.detailItemWithArrow}>
            <div className={styles.detailItemText}>投诉</div>
            <img src={rightIcon as unknown as string} alt="进入" className={styles.rightArrow} />
          </div>
        </div>
      </div>

      {/* 清空聊天记录确认弹窗 */}
      <ConfirmDialog
        visible={showClearDialog}
        message={`是否清除与该好友的聊天记录？`}
        confirmText="清空聊天记录"
        cancelText="取消"
        confirmButtonColor="#ff3b30"
        onConfirm={handleClearChatHistory}
        onCancel={() => setShowClearDialog(false)}
      />
    </div>
  );
};

export default ChatDetailPage;



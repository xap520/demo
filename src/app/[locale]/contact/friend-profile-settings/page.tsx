'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/app/components/Header';
import CommonToast from '@/components/CommonToast';
import styles from './index.module.scss';

const FriendProfileSettingsPage: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // const userId = searchParams.get('userId');
  const imId = searchParams.get('imId');
  const nickname = searchParams.get('nickname') || '';
  const wording = searchParams.get('wording') || '';
  const faceUrl = searchParams.get('faceUrl') || '';
  
  const [remark, setRemark] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const handleBack = () => {
    router.back();
  };

  const handleComplete = async () => {
    if (remark.length > 15) {
      setToastMessage('备注不能超过15字');
      setShowToast(true);
      return;
    }

    try {
      setIsSubmitting(true);
      
      // 调用腾讯IM SDK同意好友申请
      const { default: imStore } = await import('@/stores/im.store');
      
      // 确保IM状态正常
      const isReady = await imStore.ensureIMReady();
      if (!isReady) {
        setToastMessage('系统初始化失败，请重试');
        setShowToast(true);
        return;
      }
      
      console.log('【好友验证】开始同意好友申请:', { imId, remark: remark.trim() });
      
      const success = await imStore.acceptFriendApplication(imId || '', remark.trim());
      console.log('【好友验证】同意好友申请结果:', success);
      
      if (success) {
        setToastMessage('发送成功');
        setShowToast(true);
        
        // 触发好友申请列表更新事件
        window.dispatchEvent(new CustomEvent('friendApplicationUpdated', {
          detail: { action: 'accepted', userID: imId }
        }));
        
        // 触发好友列表更新事件
        window.dispatchEvent(new CustomEvent('friendListUpdated', {
          detail: { action: 'added', userID: imId }
        }));
        
        // 成功后返回好友申请列表
        setTimeout(() => {
          router.push('/contact/friend-requests');
        }, 1500);
      } else {
        setToastMessage('操作失败，请重试');
        setShowToast(true);
      }
    } catch (error) {
      console.error('【好友验证】同意好友申请失败:', error);
      setToastMessage('操作失败，请重试');
      setShowToast(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClearRemark = () => {
    setRemark('');
  };

  return (
    <div className={styles.container}>
      <Header 
        title="设置好友备注" 
        onBack={handleBack}
        right={
          <button 
            className={styles.completeButton}
            onClick={handleComplete}
            disabled={isSubmitting}
          >
            {isSubmitting ? '正在添加' : '完成'}
          </button>
        }
      />
      
      <div className={styles.content}>
        {/* 用户资料卡片 */}
        <div className={styles.profileCard}>
          <div className={styles.avatarContainer}>
            <img 
              src={faceUrl || '/images/ucoin/user.png'} 
              alt={nickname}
              className={styles.avatar}
            />
          </div>
          
          <div className={styles.profileInfo}>
            <div className={styles.nameRow}>
              <span className={styles.nickname}>{nickname}</span>
              <span className={styles.userId}>ID: {imId}</span>
            </div>
          </div>
        </div>

        {/* 申请消息 */}
        <div className={styles.messageCard}>
          <div className={styles.messageContent}>
            {wording || '可以加个好友吗?'}
          </div>
        </div>

        {/* 备注输入 */}
        <div className={styles.remarkSection}>
          <div className={styles.inputContainer}>
            <input
              className={styles.remarkInput}
              type="text"
              placeholder="请输入备注"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              maxLength={15}
            />
            {remark && (
              <button
                className={styles.clearButton}
                onClick={handleClearRemark}
              >
                ×
              </button>
            )}
          </div>
          <div className={styles.charCount}>{remark.length}/15</div>
        </div>
      </div>

      {/* Toast提示 */}
      <CommonToast
        visible={showToast}
        message={toastMessage}
        type={toastMessage.includes('成功') ? 'success' : 'error'}
        onClose={() => setShowToast(false)}
      />
    </div>
  );
};

export default FriendProfileSettingsPage;


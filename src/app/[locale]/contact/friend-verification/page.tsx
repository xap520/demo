'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/app/components/Header';
import CommonToast from '@/components/CommonToast';
import styles from './index.module.scss';

const FriendVerificationPage: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const userId = searchParams.get('userId');
  const imId = searchParams.get('imId');
  const type = searchParams.get('type'); // 1: 我发起的, 2: 我收到的
  const status = searchParams.get('status');
  const nickname = searchParams.get('nickname') || '';
  const wording = searchParams.get('wording') || '';
  const faceUrl = searchParams.get('faceUrl') || '';
  
  const [showToast, setShowToast] = useState(false);
  const [toastMessage] = useState('');

  const handleBack = () => {
    router.back();
  };

  const handleGoToVerification = () => {
    // 跳转到资料设置页面
    router.push(`/contact/friend-profile-settings?userId=${userId}&imId=${imId}&nickname=${encodeURIComponent(nickname)}&wording=${encodeURIComponent(wording)}&faceUrl=${encodeURIComponent(faceUrl)}`);
  };

  const handleProfileSettings = () => {
    // 跳转到资料设置页面
    router.push(`/contact/friend-profile-settings?userId=${userId}&imId=${imId}&nickname=${encodeURIComponent(nickname)}&wording=${encodeURIComponent(wording)}&faceUrl=${encodeURIComponent(faceUrl)}`);
  };

  const isReceived = type === '1'; // type=1表示我收到的
  const isPending = status === '1';
  
  console.log('【验证页面】参数:', { type, status, isReceived, isPending, typeType: typeof type, statusType: typeof status });

  return (
    <div className={styles.container}>
      <Header title="新朋友前往验证" onBack={handleBack} />
      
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
          <div className={styles.messageHeader}>
            <span className={styles.senderName}>客服1</span>
            <span className={styles.replyLink}>回复</span>
          </div>
          <div className={styles.messageContent}>
            {wording || '可以加个好友吗?'}
          </div>
        </div>

        {/* 操作按钮 */}
        <div className={styles.actionSection}>
          {isReceived ? (
            // 我收到的申请 - 显示"前往验证"按钮
            <button 
              className={styles.verifyButton}
              onClick={handleGoToVerification}
            >
              前往验证
            </button>
          ) : (
            // 我发起的申请 - 显示"等待验证"按钮（不可点击）
            <button 
              className={styles.waitingButton}
              disabled
            >
              等待验证
            </button>
          )}
        </div>

        {/* 资料设置选项 */}
        <div className={styles.settingsSection}>
          <div className={styles.settingItem} onClick={handleProfileSettings}>
            <span className={styles.settingText}>设置好友备注</span>
            <span className={styles.settingArrow}>›</span>
          </div>
          <div className={styles.settingItem}>
            <span className={styles.settingText}>投诉</span>
            <span className={styles.settingArrow}>›</span>
          </div>
        </div>
      </div>

      {/* Toast提示 */}
      <CommonToast
        visible={showToast}
        message={toastMessage}
        type="info"
        onClose={() => setShowToast(false)}
      />
    </div>
  );
};

export default FriendVerificationPage;

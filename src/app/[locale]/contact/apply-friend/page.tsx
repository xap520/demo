'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/app/components/Header';
import CommonToast from '@/components/CommonToast';
import userStore from '@/stores/user.store';
import { applyAddFriend, ApplyAddFriendRequest } from '@/services/friend/addFriend.service';
import styles from './index.module.scss';

const ApplyFriendPage: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, setCurrentUser] = useState(userStore.currentUser);
  const [applicationText, setApplicationText] = useState('');
  const [remark, setRemark] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const targetUserId = searchParams.get('userId');
  // const targetImId = searchParams.get('imId');

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const user = await userStore.fetchCurrentUser();
      if (user) {
        setCurrentUser(user);
        setApplicationText(`你好，我是${user.nickname || '用户'}`);
      }
    } catch (error) {
      console.error('获取用户信息失败:', error);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleSubmit = async () => {
    if (!applicationText.trim()) {
      setToastMessage('请输入申请内容');
      setShowToast(true);
      return;
    }

    if (applicationText.length > 50) {
      setToastMessage('申请内容不能超过50字');
      setShowToast(true);
      return;
    }

    if (remark.length > 15) {
      setToastMessage('备注不能超过15字');
      setShowToast(true);
      return;
    }

    try {
      setIsSubmitting(true);
      
      // 调用申请好友接口
      const requestData: ApplyAddFriendRequest = {
        content: targetUserId || '',
        remark: remark.trim(),
        source: 'AddSource_Type_H5', // 搜索来源
        wording: applicationText.trim()
      };
      
      const result = await applyAddFriend(requestData);
      
      if (result && result.status) {
        setToastMessage('发送成功');
        setShowToast(true);
        
        // TODO: 申请提交后的交互逻辑（参考微信）
        // 暂时返回上一页
        setTimeout(() => {
          router.back();
        }, 1500);
      } else {
        setToastMessage(result?.message || '发送失败，请重试');
        setShowToast(true);
      }
      
    } catch (error) {
      console.error('申请好友失败:', error);
      setToastMessage('发送失败，请重试');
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
      <Header title="申请添加好友" onBack={handleBack} />
      
      <div className={styles.content}>
        {/* 发送添加申请 */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>发送添加申请</div>
          <div className={styles.textAreaContainer}>
            <textarea
              className={styles.textArea}
              placeholder="你好，我是xxx"
              value={applicationText}
              onChange={(e) => setApplicationText(e.target.value)}
              maxLength={50}
            />
            <div className={styles.charCount}>{applicationText.length}/50</div>
          </div>
        </div>

        {/* 设置备注 */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>设置备注</div>
          <div className={styles.inputContainer}>
            <input
              className={styles.input}
              type="text"
              placeholder="客服01"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              maxLength={15}
            />
            <div className={`${styles.charCount} ${styles.inputCount}`}>{remark.length}/15</div>
            {remark && (
              <button 
                className={styles.clearButton}
                onClick={handleClearRemark}
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* 发送按钮 */}
        <div className={styles.actionSection}>
          <button 
            className={`${styles.sendButton} ${isSubmitting ? styles.sending : ''}`}
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? '正在发送...' : '发送'}
          </button>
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

export default ApplyFriendPage;

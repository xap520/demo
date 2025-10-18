'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/app/components/Header';
import styles from './ApplyAddFriendPage.module.scss';

const ApplyAddFriendPage: React.FC = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    content: '你好,我是xxx',
    remark: '客服01'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleBack = () => {
    router.back();
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    
    // 模拟提交过程
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      
      // 3秒后重置状态
      setTimeout(() => {
        setIsSubmitted(false);
      }, 3000);
    }, 2000);
  };

  // todo
  const getStatusInfo = () => {
    if (isSubmitted) {
      return {
        icon: '✓',
        text: '发送成功',
        color: '#34C759'
      };
    } else if (isSubmitting) {
      return {
        icon: '⟳',
        text: '正在发送',
        color: '#007AFF'
      };
    }
    return null;
  };

  const statusInfo = getStatusInfo();

  return (
    <div className={styles.container}>
      <Header 
        title="申请添加好友" 
        onBack={handleBack}
        right={statusInfo ? (
          <div className={styles.statusIndicator}>
            <div 
              className={styles.statusIcon}
              style={{ color: statusInfo.color }}
            >
              {statusInfo.icon}
            </div>
            <span className={styles.statusText}>{statusInfo.text}</span>
          </div>
        ) : null}
      />
      
      <div className={styles.content}>
        {/* 发送添加申请 */}
        <div className={styles.formSection}>
          <label className={styles.label}>发送添加申请</label>
          <div className={styles.textAreaContainer}>
            <textarea
              className={styles.textArea}
              value={formData.content}
              onChange={(e) => handleInputChange('content', e.target.value)}
              maxLength={50}
              placeholder="你好,我是xxx"
            />
            <div className={styles.charCount}>
              {formData.content.length}/50
            </div>
          </div>
        </div>

        {/* 设置备注 */}
        <div className={styles.formSection}>
          <label className={styles.label}>设置备注</label>
          <div className={styles.inputContainer}>
            <input
              type="text"
              className={styles.input}
              value={formData.remark}
              onChange={(e) => handleInputChange('remark', e.target.value)}
              placeholder="客服01"
            />
            {formData.remark && (
              <button 
                className={styles.clearBtn}
                onClick={() => handleInputChange('remark', '')}
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* 发送按钮 */}
        <div className={styles.buttonSection}>
          <button 
            className={styles.sendButton}
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            发送
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApplyAddFriendPage;

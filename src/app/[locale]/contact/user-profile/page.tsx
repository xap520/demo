'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/app/components/Header';
import styles from './index.module.scss';
import imStore from '@/stores/im.store';
import { buildResourceUrl } from '@/utils/global';

const UserProfilePage: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 仅从URL获取必要的ID，其余资料统一走SDK
  const userId = searchParams.get('userId');
  const imId = searchParams.get('imId');
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState('');
  const [remark] = useState('这个人很懒，什么都没有留下');
  const idsMissing = !userId || !imId;

  const handleBack = () => {
    router.back();
  };

  const handleAddToContacts = () => {
    if (userId && imId) {
      router.push(`/contact/apply-friend?userId=${userId}&imId=${imId}`);
    }
  };

  // 通过IM SDK拉取资料
  useEffect(() => {
    let cancelled = false;
    async function hydrateFromIM() {
      if (!imId) return;
      console.log('【IM】 通过IM SDK获取资料', { imId });
      const profile = await imStore.getUserProfileByImId(imId);
      if (!cancelled && profile) {
        console.log('【IM】SDK返回资料', profile);
        if (profile.nickname) setNickname(profile.nickname);
        if (profile.avatar) {
          const full = await buildResourceUrl(profile.avatar);
          if (!cancelled) setAvatar(full);
        }
      } else if (!cancelled) {
        console.warn('【IM】 SDK未返回资料或已取消', { imId });
      }
    }
    hydrateFromIM();
    return () => { cancelled = true; };
  }, [imId]);

  return (
    <div className={styles.container}>
      <Header title="用户资料" onBack={handleBack} />
      
      <div className={styles.content}>
        {idsMissing ? (
          <div className={styles.error}>
            <div className={styles.errorText}>用户信息不完整</div>
          </div>
        ) : (
        <>
        {/* 用户头像和基本信息 */}
        <div className={styles.profileSection}>
          <div className={styles.avatarContainer}>
            <img 
              src={avatar || '/images/ucoin/user.png'} 
              alt={nickname}
              className={styles.avatar}
            />
          </div>
          
          <div className={styles.nameSection}>
            <div className={styles.nameRow}>
              <span className={styles.name}>{nickname}</span>
              <div className={styles.badges}>
                <div className={styles.badge}>B</div>
              </div>
            </div>
            <div className={styles.nickname}>昵称: {nickname || '未知用户'}</div>
            <div className={styles.userId}>ID: {imId}</div>
          </div>
        </div>

        {/* 备注信息 */}
        <div className={styles.remarkSection}>
          <div className={styles.remarkText}>
            {remark}
          </div>
        </div>

        {/* 添加到通讯录按钮 */}
        <div className={styles.actionSection}>
          <button 
            className={styles.addButton}
            onClick={handleAddToContacts}
          >
            添加到通讯录
          </button>
        </div>
        </>
        )}
      </div>
    </div>
  );
};

export default UserProfilePage;

'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/app/components/Header';
import SearchBar from '@/components/SearchBar';
import CommonToast from '@/components/CommonToast';
import { searchFriend } from '@/services/friend/addFriend.service';
import styles from './index.module.scss';
import scanIcon from '@/images/ucoin/contact/scan.png';
import rightIcon from '@/images/ucoin/mine/right.png';

const AddFriendPage: React.FC = () => {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const handleBack = () => {
    router.back();
  };

  const handleScan = () => {
    console.log('扫一扫');
  };

  const handleSearch = async (value: string) => {
    const keyword = value.trim();
    if (!keyword) {
      setToastMessage('请输入搜索内容');
      setShowToast(true);
      return;
    }

    try {
      setIsSearching(true);
      
      // 调用搜索用户接口
      const result = await searchFriend({
        content: keyword,
        scenario: 1 // 搜索框场景
      });
      
      if (result) {
        // 跳转到用户资料卡页
        router.push(`/contact/user-profile?userId=${result.user_id}&imId=${result.im_id}`);
      } else {
        setToastMessage('未找到用户');
        setShowToast(true);
      }
      
    } catch (error) {
      console.error('搜索失败:', error);
      setToastMessage('搜索失败，请重试');
      setShowToast(true);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className={styles.container}>
      <Header title="添加朋友" onBack={handleBack} />

      {/* 顶部灰底搜索区域 */}
      <div className={styles.searchContainer}>
        <SearchBar
          value={searchValue}
          onChange={setSearchValue}
          onSubmit={handleSearch}
          placeholder={isSearching ? "搜索中..." : "搜索"}
        />
      </div>

      {/* 白底功能列表区域 */}
      <div className={styles.sectionList}>
        <div className={styles.scanSection} onClick={handleScan}>
          <div className={styles.scanIcon}>
            <img src={scanIcon as unknown as string} alt="扫一扫" />
          </div>
          <div className={styles.scanContent}>
            <div className={styles.scanTitle}>扫一扫</div>
            <div className={styles.scanSubtitle}>扫描二维码名片</div>
          </div>
          <div className={styles.scanArrow}>
            <img src={rightIcon as unknown as string} alt="进入" />
          </div>
        </div>
      </div>

      {/* Toast提示 */}
      <CommonToast
        visible={showToast}
        message={toastMessage}
        type={toastMessage.includes('失败') ? 'error' : 'info'}
        onClose={() => setShowToast(false)}
      />
    </div>
  );
};

export default AddFriendPage;

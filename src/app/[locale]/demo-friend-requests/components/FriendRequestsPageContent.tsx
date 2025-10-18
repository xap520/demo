'use client';

import React, { useState, useEffect } from 'react';
import { Button, Input, Toast, Badge } from 'antd-mobile';
import Header from '@/app/components/Header';
import { findRequestFriend, FriendRequestItem, applyFriendCheck } from '@/services/friend/friendRequest.service';
import defaultAvatar from '@/images/ucoin/user.png';
import styles from './FriendRequestsPageContent.module.scss';

const FriendRequestsPageContent: React.FC = () => {
  const [friendRequests, setFriendRequests] = useState<FriendRequestItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
    unreadCount: 0
  });

  // 获取好友申请记录
  const fetchFriendRequests = async (page: number = 1, searchContent: string = '') => {
    setLoading(true);
    try {
      console.log('🔍 开始获取好友申请记录...', { page, searchContent });

      const result = await findRequestFriend({
        page,
        page_size: pagination.pageSize,
        content: searchContent
      });

      if (result) {
        console.log('📋 好友申请记录响应:', result);
        
        setFriendRequests(result.list || []);
        setPagination(prev => ({
          ...prev,
          page,
          total: result.t || 0,
          unreadCount: result.un_read_count || 0
        }));
      } else {
        console.log('❌ 获取好友申请记录失败');
        setFriendRequests([]);
      }
    } catch (error) {
      console.error('❌ 获取好友申请记录异常:', error);
      Toast.show('获取好友申请记录失败');
    } finally {
      setLoading(false);
    }
  };

  // 搜索好友申请
  const handleSearch = () => {
    fetchFriendRequests(1, searchKeyword.trim());
  };

  // 加载更多
  const handleLoadMore = () => {
    if (friendRequests.length < pagination.total) {
      fetchFriendRequests(pagination.page + 1, searchKeyword.trim());
    }
  };

  // 刷新数据
  const handleRefresh = () => {
    fetchFriendRequests(1, searchKeyword.trim());
  };

  // 审核通过好友申请
  const handleApproveFriend = async (request: FriendRequestItem) => {
    if (request.status !== 1) {
      Toast.show('只能审核待处理的申请');
      return;
    }

    try {
      console.log('✅ 开始审核通过好友申请:', request);

      const result = await applyFriendCheck({
        im_id: request.im_id,
        remark: request.nickname || '' // 使用昵称作为备注
      });

      if (result) {
        console.log('📋 审核通过好友申请响应:', result);
        
        if (result.code === 0 && result.status === true) {
          Toast.show('已同意好友申请');
          // 刷新列表
          handleRefresh();
          
          // 触发消息页面刷新事件
          window.dispatchEvent(new CustomEvent('friendRequestApproved', {
            detail: { imId: request.im_id, nickname: request.nickname }
          }));
        } else {
          Toast.show(`审核失败: ${result.message || '未知错误'}`);
        }
      } else {
        Toast.show('审核失败，请重试');
      }
    } catch (error) {
      console.error('❌ 审核通过好友申请异常:', error);
      Toast.show('网络错误，请重试');
    }
  };

  // 格式化时间
  const formatTime = (timestamp: number): string => {
    if (!timestamp) return '未知时间';
    
    const date = new Date(timestamp * 1000); // 假设是秒级时间戳
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return '刚刚';
    else if (minutes < 60) return `${minutes}分钟前`;
    else if (hours < 24) return `${hours}小时前`;
    else if (days < 7) return `${days}天前`;
    else {
      return `${date.getMonth() + 1}/${date.getDate()}`;
    }
  };

  // 获取状态文本
  const getStatusText = (status: number): string => {
    switch (status) {
      case 1: return '待处理';
      case 2: return '已同意';
      case 3: return '已拒绝';
      case 4: return '已过期';
      default: return '未知状态';
    }
  };

  // 获取状态样式
  const getStatusStyle = (status: number): string => {
    switch (status) {
      case 1: return styles.statusPending;
      case 2: return styles.statusAccepted;
      case 3: return styles.statusRejected;
      case 4: return styles.statusExpired;
      default: return styles.statusUnknown;
    }
  };

  // 获取类型文本
  const getTypeText = (type: number): string => {
    switch (type) {
      case 1: return '我发起的';
      case 2: return '我收到的';
      default: return '未知类型';
    }
  };

  useEffect(() => {
    fetchFriendRequests();
  }, []);

  const handleBack = () => {
    if (typeof window !== 'undefined') {
      window.history.back();
    }
  };

  return (
    <div className={styles.wrapper}>
      <Header 
        title="好友申请" 
        onBack={handleBack}
        right={
          <div className={styles.headerRight}>
            {pagination.unreadCount > 0 && (
              <Badge content={pagination.unreadCount} className={styles.unreadBadge}>
                <div className={styles.refreshButton} onClick={handleRefresh}>
                  🔄
                </div>
              </Badge>
            )}
          </div>
        }
      />
      
      {/* 搜索区域 */}
      <div className={styles.searchContainer}>
        <div className={styles.searchInput}>
          <Input
            placeholder="搜索用户ID或账号"
            value={searchKeyword}
            onChange={setSearchKeyword}
            className={styles.input}
          />
          <Button
            color="primary"
            size="small"
            onClick={handleSearch}
            className={styles.searchButton}
          >
            搜索
          </Button>
        </div>
      </div>

      {/* 统计信息 */}
      <div className={styles.statsContainer}>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>总申请数:</span>
          <span className={styles.statValue}>{pagination.total}</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>未读:</span>
          <span className={styles.statValue}>{pagination.unreadCount}</span>
        </div>
      </div>

      {/* 好友申请列表 */}
      <div className={styles.content}>
        {loading && friendRequests.length === 0 ? (
          <div className={styles.loadingContainer}>
            <div className={styles.loadingText}>加载中...</div>
          </div>
        ) : friendRequests.length === 0 ? (
          <div className={styles.emptyContainer}>
            <div className={styles.emptyText}>暂无好友申请记录</div>
          </div>
        ) : (
          <div className={styles.list}>
            {friendRequests.map((request, index) => (
              <div key={`${request.user_id}-${request.created_at}-${index}`} className={styles.item}>
                <div className={styles.itemAvatar}>
                  <img 
                    src={request.face_url || defaultAvatar} 
                    alt={request.nickname || '用户'}
                    className={styles.avatarImg}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).onerror = null;
                      (e.currentTarget as HTMLImageElement).src = defaultAvatar;
                    }}
                  />
                </div>
                <div className={styles.itemMain}>
                  <div className={styles.itemHeader}>
                    <div className={styles.itemName}>
                      {request.nickname || '未知用户'}
                    </div>
                    <div className={styles.itemType}>
                      {getTypeText(request.type)}
                    </div>
                  </div>
                  <div className={styles.itemInfo}>
                    <div className={styles.itemId}>ID: {request.user_id}</div>
                    <div className={styles.itemImId}>IM: {request.im_id}</div>
                  </div>
                  {request.wording && (
                    <div className={styles.itemWording}>
                      {request.wording}
                    </div>
                  )}
                  <div className={styles.itemSource}>
                    来源: {request.source}
                  </div>
                </div>
                <div className={styles.itemMeta}>
                  <div className={styles.itemTime}>
                    {formatTime(request.created_at)}
                  </div>
                  <div className={`${styles.itemStatus} ${getStatusStyle(request.status)}`}>
                    {getStatusText(request.status)}
                  </div>
                  {/* 显示审核按钮的条件：待处理状态 */}
                  {request.status === 1 ? (
                    <div className={styles.itemActions}>
                      <Button
                        color="primary"
                        size="mini"
                        onClick={() => handleApproveFriend(request)}
                        className={styles.approveButton}
                      >
                        同意
                      </Button>
                    </div>
                  ) : (
                    <div className={styles.debugInfo}>
                      <div style={{fontSize: '10px', color: '#999'}}>
                        状态:{request.status} 类型:{request.type}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 加载更多按钮 */}
        {friendRequests.length > 0 && friendRequests.length < pagination.total && (
          <div className={styles.loadMoreContainer}>
            <Button
              color="primary"
              size="small"
              loading={loading}
              onClick={handleLoadMore}
            >
              {loading ? '加载中...' : '加载更多'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FriendRequestsPageContent;

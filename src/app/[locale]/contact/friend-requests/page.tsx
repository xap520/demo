'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/app/components/Header';
import CommonToast from '@/components/CommonToast';
import styles from './index.module.scss';
import { findRequestFriend, FriendRequestItem } from '@/services/friend/friendRequest.service';

// 使用业务接口的数据结构
type FriendRequest = FriendRequestItem;

const FriendRequestsPage: React.FC = () => {
  const router = useRouter();
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage] = useState('');

  useEffect(() => {
    fetchFriendRequests();
  }, []);

  // 监听好友申请列表更新事件
  useEffect(() => {
    const handleFriendApplicationUpdate = (event: CustomEvent) => {
      console.log('【好友申请】收到好友申请列表更新事件:', event.detail);
      // 重新获取好友申请列表
      fetchFriendRequests();
    };

    window.addEventListener('friendApplicationUpdated', handleFriendApplicationUpdate as EventListener);
    return () => {
      window.removeEventListener('friendApplicationUpdated', handleFriendApplicationUpdate as EventListener);
    };
  }, []);

  const fetchFriendRequests = async () => {
    try {
      setLoading(true);
      console.log('【好友申请】开始获取好友申请列表...');
      
      // 调用业务接口获取好友申请列表
      const response = await findRequestFriend({
        page: 1,
        page_size: 20
      });
      
      if (response && Array.isArray(response.list)) {
        console.log('【好友申请】获取好友申请列表成功:', response);
        console.log('【好友申请】原始数据:', response.list);
        
        // 显示所有申请，不进行过滤（类似微信新朋友页面）
        setRequests(response.list);
      } else {
        console.warn('【好友申请】获取好友申请列表失败或数据为空');
        console.log('【好友申请】响应结构:', response);
        setRequests([]);
      }
    } catch (error) {
      console.error('【好友申请】获取好友申请失败:', error);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  // 保留实现供后续按钮接入，但当前未使用，避免构建报错
  // const handleAccept = async (_requestId: string) => {
  //   try {
  //     const target = undefined as any;
  //     if (!target) {
  //       console.error('❌ 【好友申请】未找到目标申请:', _requestId);
  //       return;
  //     }
      
  //     // 使用腾讯IM SDK同意好友申请
  //     const { default: imStore } = await import('@/stores/im.store');
      
  //     // 确保IM状态正常
  //     const isReady = await imStore.ensureIMReady();
  //     if (!isReady) {
  //       setToastMessage('系统初始化失败，请重试');
  //       setShowToast(true);
  //       return;
  //     }
      
  //     console.log('【好友申请】开始同意好友申请:', { imId: target.im_id, nickname: target.nickname });
      
  //     const success = await imStore.acceptFriendApplication(target.im_id, target.nickname);
  //     console.log('【好友申请】同意好友申请结果:', success);
      
  //     if (success) {
  //       setRequests(prev => prev.map(req => req.user_id === _requestId ? { ...req, status: 2 } : req));
  //       setToastMessage('已同意好友申请');
  //       setShowToast(true);
        
  //       // 触发好友申请列表更新事件，让其他页面也能感知到变化
  //       window.dispatchEvent(new CustomEvent('friendApplicationUpdated', {
  //         detail: { action: 'accepted', userID: target.im_id }
  //       }));
        
  //       // 触发好友列表更新事件
  //       window.dispatchEvent(new CustomEvent('friendListUpdated', {
  //         detail: { action: 'added', userID: target.im_id }
  //       }));
  //     } else {
  //       setToastMessage('操作失败，请重试');
  //       setShowToast(true);
  //     }
  //   } catch (error) {
  //     console.error('❌ 【好友申请】同意申请异常:', error);
  //     setToastMessage('操作失败，请重试');
  //     setShowToast(true);
  //   }
  // };

  // const handleReject = async (_requestId: string) => {
  //   try {
  //     const target = undefined as any;
  //     if (!target) return;
      
  //     // 使用腾讯IM SDK拒绝好友申请
  //     const { default: imStore } = await import('@/stores/im.store');
      
  //     // 确保IM状态正常
  //     const isReady = await imStore.ensureIMReady();
  //     if (!isReady) {
  //       setToastMessage('系统初始化失败，请重试');
  //       setShowToast(true);
  //       return;
  //     }
      
  //     console.log('【好友申请】开始拒绝好友申请:', { imId: target.im_id });
      
  //     const success = await imStore.refuseFriendApplication(target.im_id);
  //     console.log('【好友申请】拒绝好友申请结果:', success);
      
  //     if (success) {
  //       setRequests(prev => 
  //         prev.map(req => 
  //           req.user_id === _requestId 
  //             ? { ...req, status: 3 }
  //             : req
  //         )
  //       );
        
  //       setToastMessage('已拒绝好友申请');
  //       setShowToast(true);
        
  //       // 触发好友申请列表更新事件，让其他页面也能感知到变化
  //       window.dispatchEvent(new CustomEvent('friendApplicationUpdated', {
  //         detail: { action: 'rejected', userID: target.im_id }
  //       }));
  //     } else {
  //       setToastMessage('操作失败，请重试');
  //       setShowToast(true);
  //     }
  //   } catch (error) {
  //     console.error('【好友申请】拒绝好友申请失败:', error);
  //     setToastMessage('操作失败，请重试');
  //     setShowToast(true);
  //   }
  // };

  // const handleDelete = async (_requestId: string) => {
  //   try {
  //     // TODO: 调用删除好友申请接口
  //     // setRequests(prev => prev.filter(req => req.user_id !== requestId));
  //     setToastMessage('已删除');
  //     setShowToast(true);
  //   } catch (error) {
  //     console.error('删除好友申请失败:', error);
  //     setToastMessage('删除失败，请重试');
  //     setShowToast(true);
  //   }
  // };

  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp * 1000); // 业务接口返回的是秒级时间戳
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

  // 根据时间分组（最近一周和更早）
  const now = Date.now();
  const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000;
  
  const recentRequests = requests.filter(req => req.created_at * 1000 > oneWeekAgo);
  const olderRequests = requests.filter(req => req.created_at * 1000 <= oneWeekAgo);

  // 处理查看按钮点击
  const handleViewClick = (request: FriendRequest) => {
    // 跳转到验证页面，传递申请信息
    router.push(`/contact/friend-verification?userId=${request.user_id}&imId=${request.im_id}&type=${request.type}&status=${request.status}&nickname=${encodeURIComponent(request.nickname)}&wording=${encodeURIComponent(request.wording)}&faceUrl=${encodeURIComponent(request.face_url || '')}`);
  };

  // 根据状态渲染不同的操作按钮
  const renderActionButton = (request: FriendRequest) => {
    const { type, status } = request;
    
    console.log('【好友申请】渲染按钮:', { type, status, nickname: request.nickname });
    
    // 所有待处理的申请都显示"查看"按钮
    if (status === 1) {
      return <button className={styles.viewButton} onClick={() => handleViewClick(request)}>查看</button>;
    }
    
    // 其他状态显示对应文字
    if (status === 2) {
      return <span className={styles.statusText}>↗已添加</span>;
    } else if (status === 3) {
      return <span className={styles.statusText}>已拒绝</span>;
    } else if (status === 4) {
      return <span className={styles.statusText}>已过期</span>;
    }
    
    return null;
  };

  return (
    <div className={styles.container}>
      <Header title="好友申请" onBack={handleBack} />
      
      <div className={styles.content}>
        {loading ? (
          <div className={styles.loading}>
            <div className={styles.loadingText}>加载中...</div>
          </div>
        ) : requests.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyText}>暂无好友申请</div>
          </div>
        ) : (
          <div className={styles.list}>
            {/* 最近一周 */}
            {recentRequests.length > 0 && (
              <>
                <div className={styles.sectionHeader}>最近一周</div>
                {recentRequests.map((request) => (
                  <div key={request.user_id} className={styles.requestItem}>
                    <div className={styles.avatarContainer}>
                      <img 
                        src={request.face_url || '/images/ucoin/user.png'} 
                        alt={request.nickname}
                        className={styles.avatar}
                      />
                    </div>
                    
                    <div className={styles.contentSection}>
                      <div className={styles.nameRow}>
                        <span className={styles.name}>{request.nickname}</span>
                        <span className={styles.time}>{formatTime(request.created_at)}</span>
                      </div>
                      
                      <div className={styles.applicationText}>
                        {request.wording}
                      </div>
                    </div>
                    
                    <div className={styles.actionSection}>
                      {renderActionButton(request)}
                    </div>
                  </div>
                ))}
              </>
            )}
            
            {/* 更早 */}
            {olderRequests.length > 0 && (
              <>
                <div className={styles.sectionHeader}>更早</div>
                {olderRequests.map((request) => (
                  <div key={request.user_id} className={styles.requestItem}>
                    <div className={styles.avatarContainer}>
                      <img 
                        src={request.face_url || '/images/ucoin/user.png'} 
                        alt={request.nickname}
                        className={styles.avatar}
                      />
                    </div>
                    
                    <div className={styles.contentSection}>
                      <div className={styles.nameRow}>
                        <span className={styles.name}>{request.nickname}</span>
                        <span className={styles.time}>{formatTime(request.created_at)}</span>
                      </div>
                      
                      <div className={styles.applicationText}>
                        {request.wording}
                      </div>
                    </div>
                    
                    <div className={styles.actionSection}>
                      {renderActionButton(request)}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>

      {/* Toast提示 */}
      <CommonToast
        visible={showToast}
        message={toastMessage}
        type={toastMessage.includes('成功') || toastMessage.includes('已') ? 'success' : 'error'}
        onClose={() => setShowToast(false)}
      />
    </div>
  );
};

export default FriendRequestsPage;

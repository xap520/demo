'use client';

import React, { useState, useEffect } from 'react';
import imStore from '@/stores/im.store';
import styles from './page.module.scss';

interface FriendApplication {
  userID: string;
  nick?: string;
  faceUrl?: string;
  addWording?: string;
  addTime: number;
  addSource: string;
}

interface FriendInfo {
  userID: string;
  nick?: string;
  faceUrl?: string;
  addTime: number;
  remark?: string;
}

const SDKDemoPage: React.FC = () => {
  const [friendID, setFriendID] = useState('');
  const [addWording, setAddWording] = useState('');
  const [friendApplications, setFriendApplications] = useState<FriendApplication[]>([]);
  const [friendList, setFriendList] = useState<FriendInfo[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastFetchTime, setLastFetchTime] = useState<number>(0);

  // 添加日志
  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
    console.log(`[SDK Demo] ${message}`);
  };

  // 打印IM状态快照
  const logIMState = (stage: string) => {
    try {
      // getCurrentState 可用则优先
      const snapshot: any = (imStore as any)?.getCurrentState
        ? (imStore as any).getCurrentState()
        : (imStore as any)?.state;
      const safe = snapshot ? {
        isInitialized: snapshot.isInitialized,
        isLoggedIn: snapshot.isLoggedIn,
        isSDKReady: snapshot.isSDKReady,
        sdkAppId: snapshot.sdkAppId,
        userId: snapshot.userId,
        hasUserSig: !!snapshot.userSig,
        hasChat: !!snapshot.chatInstance,
        error: snapshot.error,
      } : 'no-state';
      console.groupCollapsed(`[SDK Demo] 状态快照 - ${stage}`);
      console.table(safe as any);
      console.groupEnd();
      addLog(`STATE(${stage}) => ${JSON.stringify(safe)}`);
    } catch (e: any) {
      addLog(`STATE(${stage}) 获取失败: ${e?.message || e}`);
    }
  };

  // 清空日志
  const clearLogs = () => {
    setLogs([]);
  };

  // 1. 申请好友
  const handleAddFriend = async () => {
    if (!friendID.trim()) {
      addLog('❌ 请输入好友ID');
      return;
    }

    setLoading(true);
    addLog(`🚀 开始申请好友: ${friendID}`);

    try {
      // 确保IM状态正常
      const isReady = await imStore.ensureIMReady();
      if (!isReady) {
        addLog('❌ IM状态异常，无法申请好友');
        return;
      }

      console.groupCollapsed('[SDK Demo] STEP addFriend 请求');
      console.log('params:', { to: friendID, wording: addWording, source: 'AddSource_Type_H5' });
      console.time('addFriend');
      const result = await imStore.addFriend(friendID, addWording);
      console.timeEnd('addFriend');
      console.log('raw:', result);
      console.groupEnd();
      
      addLog(`✅ 申请好友成功: ${JSON.stringify(result)}`);
      
      // 清空输入
      setFriendID('');
      setAddWording('');
      
      // 刷新申请列表
      await fetchFriendApplications();
      
    } catch (error: any) {
      addLog(`❌ 申请好友失败: ${error.message || error}`);
      console.error('申请好友失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 2. 获取好友申请列表
  const fetchFriendApplications = async (forceRefresh: boolean = false) => {
    const now = Date.now();
    const timeSinceLastFetch = now - lastFetchTime;
    
    // 防抖：如果不是强制刷新且距离上次获取不到2秒，则跳过
    if (!forceRefresh && timeSinceLastFetch < 2000) {
      addLog('⏳ 距离上次获取时间太短，跳过本次请求');
      return;
    }
    
    addLog('🚀 开始获取好友申请列表');
    
    try {
      // 确保IM状态正常
      const isReady = await imStore.ensureIMReady();
      if (!isReady) {
        addLog('❌ IM状态异常，无法获取申请列表');
        return;
      }

      console.groupCollapsed('[SDK Demo] STEP getFriendApplicationList 请求');
      console.time('getFriendApplicationList');
      const result = await imStore.getFriendApplicationList();
      console.timeEnd('getFriendApplicationList');
      console.log('raw:', result);
      console.groupEnd();
      
      addLog(`✅ 获取申请列表成功: ${JSON.stringify(result)}`);
      
      if (result && Array.isArray(result)) {
        setFriendApplications(result);
        addLog(`📋 申请列表数量: ${result.length}`);
      } else {
        setFriendApplications([]);
        addLog('📋 申请列表为空');
      }
      
      setLastFetchTime(now);
      
    } catch (error: any) {
      addLog(`❌ 获取申请列表失败: ${error.message || error}`);
      console.error('获取申请列表失败:', error);
    }
  };

  // 3. 同意好友申请
  const handleAcceptFriend = async (userID: string) => {
    addLog(`🚀 开始同意好友申请: ${userID}`);
    
    try {
      // 确保IM已初始化
      const initSuccess = await imStore.initializeFromStorage() && await imStore.initializeIM();
      if (!initSuccess) {
        addLog('❌ IM未初始化，无法同意申请');
        return;
      }

      // 确保已登录
      if (!imStore.state.isLoggedIn) {
        const loginResult = await imStore.loginIM();
        if (!loginResult) {
          addLog('❌ IM未登录，无法同意申请');
          return;
        }
      }

      console.groupCollapsed('[SDK Demo] STEP acceptFriendApplication 请求');
      console.log('params:', { userID, type: 'SNS_APPLICATION_AGREE_AND_ADD' });
      console.time('acceptFriendApplication');
      const result = await imStore.acceptFriendApplication(userID);
      console.timeEnd('acceptFriendApplication');
      console.log('raw:', result);
      console.groupEnd();
      
      addLog(`✅ 同意申请成功: ${JSON.stringify(result)}`);
      
      // 刷新申请列表和好友列表
      await fetchFriendApplications();
      await fetchFriendList();
      
    } catch (error: any) {
      addLog(`❌ 同意申请失败: ${error.message || error}`);
      console.error('同意申请失败:', error);
    }
  };

  // 4. 拒绝好友申请
  const handleRejectFriend = async (userID: string) => {
    addLog(`🚀 开始拒绝好友申请: ${userID}`);
    
    try {
      // 确保IM已初始化
      const initSuccess = await imStore.initializeFromStorage() && await imStore.initializeIM();
      if (!initSuccess) {
        addLog('❌ IM未初始化，无法拒绝申请');
        return;
      }

      // 确保已登录
      if (!imStore.state.isLoggedIn) {
        const loginResult = await imStore.loginIM();
        if (!loginResult) {
          addLog('❌ IM未登录，无法拒绝申请');
          return;
        }
      }

      console.groupCollapsed('[SDK Demo] STEP refuseFriendApplication 请求');
      console.log('params:', { userID });
      console.time('refuseFriendApplication');
      const result = await imStore.refuseFriendApplication(userID);
      console.timeEnd('refuseFriendApplication');
      console.log('raw:', result);
      console.groupEnd();
      
      addLog(`✅ 拒绝申请成功: ${JSON.stringify(result)}`);
      
      // 刷新申请列表
      await fetchFriendApplications();
      
    } catch (error: any) {
      addLog(`❌ 拒绝申请失败: ${error.message || error}`);
      console.error('拒绝申请失败:', error);
    }
  };

  // 5. 获取好友列表
  const fetchFriendList = async () => {
    addLog('🚀 开始获取好友列表');
    
    try {
      // 确保IM状态正常
      const isReady = await imStore.ensureIMReady();
      if (!isReady) {
        addLog('❌ IM状态异常，无法获取好友列表');
        return;
      }

      console.groupCollapsed('[SDK Demo] STEP getFriendList 请求');
      console.time('getFriendList');
      const result = await imStore.getFriendList();
      console.timeEnd('getFriendList');
      console.log('raw:', result);
      console.groupEnd();
      
      addLog(`✅ 获取好友列表成功: ${JSON.stringify(result)}`);
      
      if (result && Array.isArray(result)) {
        setFriendList(result);
        addLog(`👥 好友数量: ${result.length}`);
      } else {
        setFriendList([]);
        addLog('👥 好友列表为空');
      }
      
    } catch (error: any) {
      addLog(`❌ 获取好友列表失败: ${error.message || error}`);
      console.error('获取好友列表失败:', error);
    }
  };

  // 6. 强制刷新申请列表（多次尝试）
  const forceRefreshApplications = async () => {
    addLog('🚀 开始强制刷新申请列表（多次尝试）...');
    
    for (let i = 1; i <= 3; i++) {
      addLog(`📋 第${i}次尝试获取申请列表...`);
      
      try {
        // 确保IM状态正常
        const isReady = await imStore.ensureIMReady();
        if (!isReady) {
          addLog(`❌ 第${i}次尝试：IM状态异常`);
          continue;
        }

        console.groupCollapsed(`[SDK Demo] STEP getFriendApplicationList 第${i}次尝试`);
        console.time(`getFriendApplicationList-${i}`);
        const result = await imStore.getFriendApplicationList();
        console.timeEnd(`getFriendApplicationList-${i}`);
        console.log('raw:', result);
        console.groupEnd();
        
        addLog(`✅ 第${i}次尝试结果: ${JSON.stringify(result)}`);
        
        if (result && Array.isArray(result) && result.length > 0) {
          addLog(`🎉 第${i}次尝试成功！找到${result.length}个申请`);
          setFriendApplications(result);
          setLastFetchTime(Date.now());
          return;
        } else {
          addLog(`📋 第${i}次尝试：申请列表为空`);
        }
        
        // 等待1秒再试
        if (i < 3) {
          addLog('⏳ 等待1秒后重试...');
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
      } catch (error: any) {
        addLog(`❌ 第${i}次尝试失败: ${error.message || error}`);
      }
    }
    
    addLog('⚠️ 3次尝试后仍未获取到申请列表，可能确实没有申请或SDK有问题');
  };

  // 7. 检查当前用户资料（排查allowType问题）
  const checkMyProfile = async () => {
    addLog('🚀 开始检查当前用户资料...');
    
    try {
      // 确保IM已初始化
      const initSuccess = await imStore.initializeFromStorage() && await imStore.initializeIM();
      if (!initSuccess) {
        addLog('❌ IM未初始化，无法检查用户资料');
        return;
      }

      // 确保已登录
      if (!imStore.state.isLoggedIn) {
        const loginResult = await imStore.loginIM();
        if (!loginResult) {
          addLog('❌ IM未登录，无法检查用户资料');
          return;
        }
      }

      console.groupCollapsed('[SDK Demo] STEP getMyProfile 请求');
      console.time('getMyProfile');
      const result = await imStore.getMyProfile();
      console.timeEnd('getMyProfile');
      console.log('raw:', result);
      console.groupEnd();
      
      addLog(`✅ 用户资料获取成功: ${JSON.stringify(result)}`);
      
      const allowType = result?.data?.allowType;
      if (allowType === 'ALLOW_TYPE_ALLOW_ANY') {
        addLog('⚠️ 发现问题了！当前用户设置为"允许任何人添加好友"');
        addLog('⚠️ 这就是为什么getFriendApplicationList()返回空的原因！');
        addLog('💡 建议：需要修改用户设置，改为需要确认好友申请');
      } else {
        addLog(`✅ 当前用户需要确认好友申请，allowType: ${allowType}`);
      }
      
    } catch (error: any) {
      addLog(`❌ 检查用户资料失败: ${error.message || error}`);
      console.error('检查用户资料失败:', error);
    }
  };

  // 7. 删除好友
  const handleDeleteFriend = async (userID: string) => {
    addLog(`🚀 开始删除好友: ${userID}`);
    
    try {
      // 确保IM已初始化
      const initSuccess = await imStore.initializeFromStorage() && await imStore.initializeIM();
      if (!initSuccess) {
        addLog('❌ IM未初始化，无法删除好友');
        return;
      }

      // 确保已登录
      if (!imStore.state.isLoggedIn) {
        const loginResult = await imStore.loginIM();
        if (!loginResult) {
          addLog('❌ IM未登录，无法删除好友');
          return;
        }
      }

      console.groupCollapsed('[SDK Demo] STEP deleteFriend 请求');
      console.log('params:', { userID });
      console.time('deleteFriend');
      const result = await imStore.deleteFriend(userID);
      console.timeEnd('deleteFriend');
      console.log('raw:', result);
      console.groupEnd();
      
      addLog(`✅ 删除好友成功: ${JSON.stringify(result)}`);
      
      // 刷新好友列表
      await fetchFriendList();
      
    } catch (error: any) {
      addLog(`❌ 删除好友失败: ${error.message || error}`);
      console.error('删除好友失败:', error);
    }
  };

  // 初始化IM
  const initializeIM = async () => {
    addLog('🚀 开始初始化IM...');
    logIMState('init:start');
    
    try {
      // 先从localStorage恢复配置
      const configRestored = await imStore.initializeFromStorage();
      if (!configRestored) {
        addLog('❌ 无法从localStorage恢复IM配置，请先登录');
        logIMState('init:restore-failed');
        return false;
      }
      
      addLog('✅ 从localStorage恢复IM配置成功');
      logIMState('init:restored');
      
      // 初始化IM SDK
      const initResult = await imStore.initializeIM();
      if (!initResult) {
        addLog('❌ IM SDK初始化失败');
        logIMState('init:sdk-init-failed');
        return false;
      }
      
      addLog('✅ IM SDK初始化成功');
      logIMState('init:sdk-initialized');
      
      // 登录IM
      const loginResult = await imStore.loginIM();
      if (!loginResult) {
        addLog('❌ IM登录失败');
        logIMState('init:login-failed');
        return false;
      }
      
      addLog('✅ IM登录成功');
      logIMState('init:login-success');
      return true;
      
    } catch (error: any) {
      addLog(`❌ IM初始化失败: ${error.message || error}`);
      console.error('IM初始化失败:', error);
      logIMState('init:error');
      return false;
    }
  };

  // 页面加载时初始化IM并获取数据（只执行一次）
  useEffect(() => {
    let isInitialized = false;
    let eventHandlers: { onFriendListUpdated: any; onFriendApplicationUpdated: any } | null = null;
    
    const initAndFetch = async () => {
      if (isInitialized) {
        addLog('⚠️ 页面已初始化，跳过重复初始化');
        return;
      }
      
      isInitialized = true;
      addLog('🎯 SDK Demo 页面加载完成');
      
      // 事件监听：FRIEND_LIST_UPDATED / FRIEND_APPLICATION_LIST_UPDATED
      const onFriendListUpdated = (evt: any) => {
        console.groupCollapsed('[SDK Demo] EVENT FRIEND_LIST_UPDATED');
        console.log('event.detail:', evt?.detail);
        console.groupEnd();
        addLog('🔔 事件: FRIEND_LIST_UPDATED');
        // 事件触发时自动刷新好友列表
        fetchFriendList();
      };
      const onFriendApplicationUpdated = (evt: any) => {
        console.groupCollapsed('[SDK Demo] EVENT FRIEND_APPLICATION_LIST_UPDATED');
        console.log('event.detail:', evt?.detail);
        console.groupEnd();
        addLog('🔔 事件: FRIEND_APPLICATION_LIST_UPDATED');
        // 事件触发时自动刷新申请列表
        fetchFriendApplications();
      };
      
      // 保存事件处理器引用
      eventHandlers = { onFriendListUpdated, onFriendApplicationUpdated };
      
      if (typeof window !== 'undefined') {
        window.addEventListener('friendListUpdated', onFriendListUpdated as any);
        window.addEventListener('friendApplicationUpdated', onFriendApplicationUpdated as any);
      }
      
      const initSuccess = await initializeIM();
      if (initSuccess) {
        addLog('🎉 IM初始化完成，开始获取数据...');
        await fetchFriendApplications();
        await fetchFriendList();
      } else {
        addLog('⚠️ IM初始化失败，无法获取数据');
      }
    };
    
    initAndFetch();
    
    // 清理函数
    return () => {
      if (typeof window !== 'undefined' && eventHandlers) {
        window.removeEventListener('friendListUpdated', eventHandlers.onFriendListUpdated as any);
        window.removeEventListener('friendApplicationUpdated', eventHandlers.onFriendApplicationUpdated as any);
      }
    };
  }, []); // 空依赖数组，确保只执行一次

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>SDK Demo - 好友功能测试</h1>
        <button onClick={clearLogs} className={styles.clearBtn}>
          清空日志
        </button>
      </div>

      <div className={styles.content}>
        {/* 申请好友 */}
        <div className={styles.section}>
          <h2>1. 申请好友</h2>
          <div className={styles.inputGroup}>
            <input
              type="text"
              placeholder="输入好友ID"
              value={friendID}
              onChange={(e) => setFriendID(e.target.value)}
              className={styles.input}
            />
            <input
              type="text"
              placeholder="申请理由（可选）"
              value={addWording}
              onChange={(e) => setAddWording(e.target.value)}
              className={styles.input}
            />
            <button 
              onClick={handleAddFriend} 
              disabled={loading}
              className={styles.btn}
            >
              {loading ? '申请中...' : '申请好友'}
            </button>
          </div>
        </div>

        {/* 好友申请列表 */}
        <div className={styles.section}>
          <h2>2. 好友申请列表</h2>
          <div className={styles.inputGroup}>
            <button onClick={() => fetchFriendApplications(true)} className={styles.btn}>
              刷新申请列表
            </button>
            <button onClick={forceRefreshApplications} className={styles.btn}>
              强制刷新（多次尝试）
            </button>
            <button onClick={checkMyProfile} className={styles.btn}>
              检查用户资料
            </button>
            <button 
              onClick={async () => {
                addLog('🚀 开始强制重新初始化SDK（模拟热更新）...');
                try {
                  addLog('📱 步骤1: 销毁当前SDK实例');
                  imStore.destroyIM();
                  addLog('🔄 步骤2: 重置IM状态');
                  imStore.reset();
                  addLog('⏳ 步骤3: 等待1秒');
                  await new Promise(resolve => setTimeout(resolve, 1000));
                  addLog('🔄 步骤4: 重新初始化IM');
                  const initSuccess = await initializeIM();
                  if (initSuccess) {
                    addLog('🎉 SDK重新初始化成功！');
                    addLog('📋 步骤5: 重新获取数据');
                    await fetchFriendApplications();
                    await fetchFriendList();
                    addLog('✅ 强制重新初始化完成！');
                  } else {
                    addLog('❌ SDK重新初始化失败');
                  }
                } catch (error: any) {
                  addLog(`❌ 强制重新初始化失败: ${error.message || error}`);
                }
              }} 
              className={styles.btn}
              style={{backgroundColor: '#ff6b35', color: 'white'}}
            >
              强制重新初始化SDK
            </button>
          </div>
          <div className={styles.list}>
            {friendApplications.length === 0 ? (
              <div className={styles.empty}>暂无申请</div>
            ) : (
              friendApplications.map((app) => (
                <div key={app.userID} className={styles.item}>
                  <div className={styles.info}>
                    <div className={styles.userID}>{app.userID}</div>
                    <div className={styles.nick}>{app.nick || '无昵称'}</div>
                    <div className={styles.wording}>{app.addWording || '无申请理由'}</div>
                    <div className={styles.time}>
                      {new Date(app.addTime * 1000).toLocaleString()}
                    </div>
                  </div>
                  <div className={styles.actions}>
                    <button 
                      onClick={() => handleAcceptFriend(app.userID)}
                      className={styles.acceptBtn}
                    >
                      同意
                    </button>
                    <button 
                      onClick={() => handleRejectFriend(app.userID)}
                      className={styles.rejectBtn}
                    >
                      拒绝
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 好友列表 */}
        <div className={styles.section}>
          <h2>3. 好友列表</h2>
          <button onClick={fetchFriendList} className={styles.btn}>
            刷新好友列表
          </button>
          <div className={styles.list}>
            {friendList.length === 0 ? (
              <div className={styles.empty}>暂无好友</div>
            ) : (
              friendList.map((friend) => (
                <div key={friend.userID} className={styles.item}>
                  <div className={styles.info}>
                    <div className={styles.userID}>{friend.userID}</div>
                    <div className={styles.nick}>{friend.nick || '无昵称'}</div>
                    <div className={styles.remark}>{friend.remark || '无备注'}</div>
                    <div className={styles.time}>
                      {new Date(friend.addTime * 1000).toLocaleString()}
                    </div>
                  </div>
                  <div className={styles.actions}>
                    <button 
                      onClick={() => handleDeleteFriend(friend.userID)}
                      className={styles.deleteBtn}
                    >
                      删除好友
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 日志区域 */}
        <div className={styles.section}>
          <h2>4. 操作日志</h2>
          <div className={styles.logs}>
            {logs.length === 0 ? (
              <div className={styles.empty}>暂无日志</div>
            ) : (
              logs.map((log, index) => (
                <div key={index} className={styles.log}>
                  {log}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SDKDemoPage;

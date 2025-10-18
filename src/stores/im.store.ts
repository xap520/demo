/**
 * IM 状态管理
 * @description 腾讯云IM SDK的全局状态管理
 */

import { makeAutoObservable, runInAction } from 'mobx';
import { extractSdkAppIdFromUserSig } from '@/utils/crypto';

// IM SDK 实例类型
type ChatSDK = any;

// IM 状态接口
interface IMState {
  isInitialized: boolean;      // 是否已初始化
  isLoggedIn: boolean;         // 是否已登录
  isSDKReady: boolean;         // SDK是否就绪
  sdkAppId: string;           // SDKAppID
  userId: string;             // 用户ID
  userSig: string;            // 用户签名
  chatInstance: ChatSDK | null; // Chat实例
  error: string | null;       // 错误信息
  // 在线时长统计
  loginTime: number | null;   // 登录时间戳
  totalOnlineTime: number;    // 总在线时长（毫秒）
  sessionOnlineTime: number;  // 当前会话在线时长（毫秒）
}

class IMStore {
  // 状态
  state: IMState = {
    isInitialized: false,
    isLoggedIn: false,
    isSDKReady: false,
    sdkAppId: '',
    userId: '',
    userSig: '',
    chatInstance: null,
    error: null,
    // 在线时长统计
    loginTime: null,
    totalOnlineTime: 0,
    sessionOnlineTime: 0,
  };

  constructor() {
    makeAutoObservable(this);
    this.setupGlobalEventListeners();
  }

  // 设置全局事件监听
  private setupGlobalEventListeners() {
    if (typeof window === 'undefined') return;

    // 监听IM登出事件
    window.addEventListener('imLogout', () => {
      console.log('【IM】收到登出事件，执行登出操作');
      this.logoutIM();
    });
  }

  // 设置IM SDK事件监听
  private setupIMEventListeners() {
    if (!this.state.chatInstance) return;

    // 监听好友列表更新事件
    this.state.chatInstance.on('FRIEND_LIST_UPDATED', (event: any) => {
      console.log('【IM】好友列表已更新:', event);
      // 可以在这里触发页面重新获取好友列表
      window.dispatchEvent(new CustomEvent('friendListUpdated', { detail: event }));
    });

    // 监听好友申请事件
    this.state.chatInstance.on('FRIEND_APPLICATION_LIST_UPDATED', (event: any) => {
      console.log('【IM】好友申请列表已更新:', event);
      window.dispatchEvent(new CustomEvent('friendApplicationUpdated', { detail: event }));
    });
  }

  // 设置IM配置信息
  setIMConfig(sdkAppId: string, userId: string, userSig: string) {
    runInAction(() => {
      this.state.sdkAppId = sdkAppId;
      this.state.userId = userId;
      this.state.userSig = userSig;
      this.state.error = null;
      // 重置初始化状态，允许重新初始化
      this.state.isInitialized = false;
      this.state.chatInstance = null;
    });
    
    // 加载在线时长数据
    this.loadOnlineTimeFromStorage();
  }

  // 设置Chat实例
  setChatInstance(instance: ChatSDK | null) {
    runInAction(() => {
      this.state.chatInstance = instance;
      this.state.isInitialized = instance !== null;
    });
  }

  // 设置登录状态
  setLoginStatus(isLoggedIn: boolean) {
    runInAction(() => {
      this.state.isLoggedIn = isLoggedIn;
      
      // if (isLoggedIn) {
      //   // 登录时记录时间
      //   this.state.loginTime = Date.now();
      //   console.log('【IM】记录登录时间:', new Date(this.state.loginTime).toLocaleString());
      // } else {
      //   // 登出时计算在线时长
      //   if (this.state.loginTime) {
      //     const sessionTime = Date.now() - this.state.loginTime;
      //     this.state.sessionOnlineTime = sessionTime;
      //     this.state.totalOnlineTime += sessionTime;
          
      //     console.log('【IM】本次会话在线时长:', this.formatDuration(sessionTime));
      //     console.log('【IM】累计在线时长:', this.formatDuration(this.state.totalOnlineTime));
          
      //     // 保存到localStorage
      //     this.saveOnlineTimeToStorage();
      //   }
      //   this.state.loginTime = null;
      // }
    });
  }

  // 设置错误信息
  setError(error: string | null) {
    runInAction(() => {
      this.state.error = error;
    });
  }

  // 格式化时长显示
  private formatDuration(milliseconds: number): string {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return `${days}天${hours % 24}小时${minutes % 60}分钟`;
    } else if (hours > 0) {
      return `${hours}小时${minutes % 60}分钟`;
    } else if (minutes > 0) {
      return `${minutes}分钟${seconds % 60}秒`;
    } else {
      return `${seconds}秒`;
    }
  }

  // 保存在线时长到localStorage
  private saveOnlineTimeToStorage() {
    try {
      const onlineTimeData = {
        totalOnlineTime: this.state.totalOnlineTime,
        lastUpdateTime: Date.now(),
        userId: this.state.userId
      };
      localStorage.setItem('IM_ONLINE_TIME', JSON.stringify(onlineTimeData));
      console.log('【IM】在线时长已保存到localStorage');
    } catch (error) {
      console.error('【IM】保存在线时长失败:', error);
    }
  }

  // 从localStorage加载在线时长
  private loadOnlineTimeFromStorage() {
    try {
      const onlineTimeData = localStorage.getItem('IM_ONLINE_TIME');
      if (onlineTimeData) {
        const data = JSON.parse(onlineTimeData);
        if (data.userId === this.state.userId) {
          this.state.totalOnlineTime = data.totalOnlineTime || 0;
          console.log('【IM】从localStorage加载在线时长:', this.formatDuration(this.state.totalOnlineTime));
        }
      }
    } catch (error) {
      console.error('【IM】加载在线时长失败:', error);
    }
  }

  // 获取当前会话在线时长
  getCurrentSessionOnlineTime(): number {
    if (this.state.isLoggedIn && this.state.loginTime) {
      return Date.now() - this.state.loginTime;
    }
    return 0;
  }

  // 获取总在线时长
  getTotalOnlineTime(): number {
    const currentSessionTime = this.getCurrentSessionOnlineTime();
    return this.state.totalOnlineTime + currentSessionTime;
  }

  // 获取格式化的在线时长
  getFormattedOnlineTime(): string {
    return this.formatDuration(this.getTotalOnlineTime());
  }

  // 从localStorage初始化IM信息
  async initializeFromStorage(): Promise<boolean> {
    if (typeof window === 'undefined') return false;

    try {
      const loginInfo = localStorage.getItem('LOGIN_SITE_INFO');
      if (loginInfo) {
        const parsed = JSON.parse(loginInfo);
        if (parsed.sdk_id && parsed.user_sign && parsed.user_info?.im_id) {
          console.log('【IM】从localStorage恢复配置');
          
          // 页面刷新时，先创建临时实例并强制登出，确保SDK状态重置
          try {
            // 动态导入腾讯云IM SDK
            const { default: TIM } = await import('@tencentcloud/chat');
            
            // 从user_sign中提取SDKAppID
            const sdkAppId = extractSdkAppIdFromUserSig(parsed.user_sign);
            if (sdkAppId && !isNaN(Number(sdkAppId))) {
              // 创建临时Chat实例
              const tempChatInstance = TIM.create({
                SDKAppID: parseInt(sdkAppId),
              });
              
              // 强制登出，确保SDK状态重置
              try {
                await tempChatInstance.logout();
                console.log('【IM】强制登出成功');
              } catch (logoutError: any) {
                // 临时实例刚创建，用户确实没有登录，这是正常的
                console.log('【IM】临时实例登出失败（正常现象）:', logoutError?.message || logoutError);
              }
              
              // 销毁临时实例
              await tempChatInstance.destroy();
              console.log('【IM】临时实例已销毁');
            }
          } catch (error) {
            console.warn('【IM】强制登出过程失败:', error);
          }
          
          runInAction(() => {
            this.state.sdkAppId = parsed.sdk_id;
            this.state.userSig = parsed.user_sign;
            this.state.userId = parsed.user_info.im_id;
            // 重置所有状态
            this.state.isLoggedIn = false;
            this.state.isSDKReady = false;
            this.state.isInitialized = false;
            this.state.chatInstance = null;
            this.state.error = null;
          });
          
          console.log('【IM】配置恢复完成');
          return true;
        }
      }
      console.log('【IM】localStorage中没有有效的IM配置');
      return false;
    } catch (error) {
      console.warn('【IM】从localStorage恢复配置失败:', error);
      return false;
    }
  }

  // 初始化IM SDK
  async initializeIM(): Promise<boolean> {
    console.log('【IM】开始初始化SDK');

    try {
      if (this.state.isInitialized) {
        console.log('【IM】SDK已初始化，跳过');
        return true;
      }

      if (!this.state.sdkAppId || !this.state.userSig) {
        console.error('【IM】缺少必要参数，无法初始化');
        this.setError('缺少必要参数');
        return false;
      }

      console.log('【IM】正在导入SDK...');
      // 动态导入腾讯云IM SDK
      const { default: TIM } = await import('@tencentcloud/chat');
      console.log('【IM】SDK导入成功');
      
      // 从user_sign中提取SDKAppID
      const sdkAppId = extractSdkAppIdFromUserSig(this.state.userSig);
      console.log('【IM】提取到的SDKAppID:', sdkAppId);
      
      if (!sdkAppId || isNaN(Number(sdkAppId))) {
        throw new Error(`从user_sign中提取的SDKAppID无效: ${sdkAppId}`);
      }
      
      // 创建Chat实例
      const chatInstance = TIM.create({
        SDKAppID: parseInt(sdkAppId),
      });
      try {
        // 开启SDK调试日志（DEBUG 级别。。。）
        // LOG_LEVEL: NONE=0, ERROR=1, WARN=2, INFO=3, DEBUG=4
        const debugLevel: number = (TIM as any)?.LOG_LEVEL?.DEBUG ?? 4;
        (chatInstance as any).setLogLevel?.(debugLevel);
        console.log('【IM】已开启SDK DEBUG日志, level =', debugLevel);
      } catch (e) {
        console.warn('【IM】设置SDK日志级别失败:', e);
      }
      console.log('【IM】实例创建成功');

      // 设置事件监听
      await this.setupEventListeners(chatInstance);

      this.setChatInstance(chatInstance);
      
      console.log('【IM】SDK初始化完成');
      return true;
    } catch (error) {
      console.error('【IM】SDK初始化失败:', error);
      this.setError(`初始化失败: ${error}`);
      return false;
    }
  }

  // 登录IM
  async loginIM(): Promise<boolean> {
    console.log('【IM】开始登录');

    try {
      if (!this.state.chatInstance) {
        console.error('【IM】Chat实例未初始化，无法登录');
        this.setError('Chat实例未初始化');
        return false;
      }

      if (this.state.isLoggedIn) {
        console.log('【IM】已登录，跳过');
        return true;
      }

      if (!this.state.userId || !this.state.userSig) {
        console.error('【IM】用户信息不完整，无法登录');
        this.setError('用户信息不完整');
        return false;
      }

      console.log('【IM】正在执行登录...');
      await this.state.chatInstance.login({
        userID: this.state.userId,
        userSig: this.state.userSig,
      });

      console.log('【IM】登录调用完成，设置登录状态');
      this.setLoginStatus(true);
      console.log('【IM】登录成功');
      return true;
    } catch (error: any) {
      console.error('【IM】登录失败:', error);
      
      // 检查是否是UserSig过期
      // TODO 后期优化,根据错误信息判断是否是UserSig过期
      if (true) {
        console.log('【IM】检测到UserSig过期，开始刷新...');
        const refreshSuccess = await this.refreshUserSig();
        if (refreshSuccess) {
          console.log('【IM】UserSig刷新成功，重新登录...');
          try {
            await this.state.chatInstance.login({
              userID: this.state.userId,
              userSig: this.state.userSig,
            });
            console.log('【IM】刷新后重新登录成功');
            this.setLoginStatus(true);
            
            // sig过期重新登录后，等待SDK状态完全同步
            console.log('【IM】等待SDK状态完全同步...');
            await new Promise(resolve => setTimeout(resolve, 2000)); // 等待2秒
            
            // 重新等待SDK就绪状态
            if (!this.state.isSDKReady) {
              console.log('【IM】重新等待SDK就绪...');
              await this.waitForSDKReady();
            }
            
            console.log('【IM】sig过期重新登录完成，状态已同步');
            return true;
          } catch (retryError) {
            console.error('【IM】刷新后重新登录失败:', retryError);
            this.setError(`刷新后重新登录失败: ${retryError}`);
            return false;
          }
        } else {
          console.error('【IM】UserSig刷新失败');
          this.setError('UserSig刷新失败，请重新登录');
          return false;
        }
      }
      
      this.setError(`登录失败: ${error}`);
      return false;
    }
  }

  // 等待SDK就绪
  private async waitForSDKReady(timeout: number = 10000): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.state.isSDKReady) {
        resolve();
        return;
      }

      const timeoutId = setTimeout(() => {
        reject(new Error('等待SDK就绪超时'));
      }, timeout);

      const checkReady = () => {
        if (this.state.isSDKReady) {
          clearTimeout(timeoutId);
          resolve();
        } else {
          setTimeout(checkReady, 100);
        }
      };

      checkReady();
    });
  }

  // 登出IM
  async logoutIM(): Promise<boolean> {
    try {
      if (!this.state.chatInstance || !this.state.isLoggedIn) {
        return true;
      }

      await this.state.chatInstance.logout();
      this.setLoginStatus(false);
      console.log('【IM】登出成功');
      return true;
    } catch (error) {
      console.error('【IM】登出失败:', error);
      this.setError(`登出失败: ${error}`);
      return false;
    }
  }

  // 刷新UserSig - 调用后端接口获取新的UserSig
  async refreshUserSig(): Promise<boolean> {
    try {
      console.log('【IM】开始刷新UserSig...');
      
      // 动态导入request工具
      const { request } = await import('@/utils/request');
      
      // 调用后端提供的刷新UserSig接口
      const result = await request({
        url: '/v1/chat/get_memeber/sig',
        method: 'post',
        data: {},
        showTips: true
      });
      
      console.log('【IM】刷新UserSig接口响应:', result);
      
      // 检查响应数据 - 只检查user_sign，其他都用之前保存的
      if (result && result.data && result.data.user_sign) {
        console.log('【IM】获取到新的UserSig，更新状态...');
        
        // 更新IM状态 - 只更新userSig，其他保持原有值
        runInAction(() => {
          this.state.userSig = result.data.user_sign;
          // sdkAppId和userId保持不变，使用之前登录/注册成功时保存的
        });
        
        // 更新localStorage中的LOGIN_SITE_INFO - 只更新user_sign，保持其他字段不变
        try {
          const existingLoginInfo = localStorage.getItem('LOGIN_SITE_INFO');
          if (existingLoginInfo) {
            const loginSiteInfo = JSON.parse(existingLoginInfo);
            // 只更新user_sign字段，保持其他字段不变
            loginSiteInfo.user_sign = result.data.user_sign;
            localStorage.setItem('LOGIN_SITE_INFO', JSON.stringify(loginSiteInfo));
            console.log('【IM】LOGIN_SITE_INFO已更新（只更新user_sign）');
          } else {
            console.warn('【IM】未找到现有的LOGIN_SITE_INFO，无法更新');
          }
        } catch (e) {
          console.warn('【IM】更新LOGIN_SITE_INFO失败:', e);
        }
        
        console.log('【IM】UserSig刷新成功');
        return true;
      } else {
        console.error('【IM】刷新UserSig响应数据不完整:', result);
        this.setError('刷新UserSig响应数据不完整');
        return false;
      }
    } catch (error) {
      console.error('【IM】刷新UserSig异常:', error);
      this.setError(`刷新UserSig失败: ${error}`);
      return false;
    }
  }

  // 销毁IM实例
  destroyIM() {
    if (this.state.chatInstance) {
      this.state.chatInstance.destroy();
      this.setChatInstance(null);
      this.setLoginStatus(false);
      console.log('【IM】实例已销毁');
    }
  }

  // 设置事件监听器
  private async setupEventListeners(chatInstance: ChatSDK) {
    // 动态导入TencentCloudChat以获取EVENT常量
    const { default: TencentCloudChat } = await import('@tencentcloud/chat');
    
    // 监听SDK_READY事件（使用TencentCloudChat.EVENT.SDK_READY）
    chatInstance.on(TencentCloudChat.EVENT.SDK_READY, () => {
      console.log('【IM】SDK_READY事件触发');
      runInAction(() => {
        this.state.isSDKReady = true;
      });
      // 设置IM事件监听
      this.setupIMEventListeners();
    });

    // 监听SDK_NOT_READY事件
    chatInstance.on(TencentCloudChat.EVENT.SDK_NOT_READY, () => {
      console.log('【IM】SDK_NOT_READY事件触发');
      runInAction(() => {
        this.state.isSDKReady = false;
      });
    });

    // 监听登录状态变化
    chatInstance.on('loginStateChanged', (event: any) => {
      console.log('【IM】登录状态变化:', event);
      const isLoggedIn = event.state === 'login';
      this.setLoginStatus(isLoggedIn);
    });

    // 监听登录成功事件
    chatInstance.on('login', () => {
      console.log('【IM】登录成功事件触发');
      this.setLoginStatus(true);
    });

    // 监听登出事件
    chatInstance.on('logout', () => {
      console.log('【IM】登出事件触发');
      this.setLoginStatus(false);
    });

    // 监听消息接收事件
    chatInstance.on(TencentCloudChat.EVENT.MESSAGE_RECEIVED, (event: any) => {
      console.log('【IM】收到新消息事件:', event);
      console.log('【IM】消息数据:', event.data);
      console.log('【IM】事件类型:', event.type);
      console.log('【IM】完整事件对象:', JSON.stringify(event, null, 2));
      
      // 根据实际日志，消息数据直接在 event.data 中，不是 event.data.messageList
      let messageList = [];
      
      // 尝试多种可能的数据结构
      if (Array.isArray(event.data)) {
        // 如果 event.data 直接是数组
        messageList = event.data;
        console.log('【IM】event.data 是数组，消息数量:', messageList.length);
      } else if (event.data && Array.isArray(event.data.messageList)) {
        // 如果 event.data.messageList 是数组
        messageList = event.data.messageList;
        console.log('【IM】event.data.messageList 是数组，消息数量:', messageList.length);
      } else if (event.data && event.data.length !== undefined) {
        // 如果 event.data 有 length 属性
        messageList = Array.from(event.data);
        console.log('【IM】event.data 有length属性，消息数量:', messageList.length);
      } else {
        console.log('【IM】无法解析消息数据结构');
        console.log('【IM】event.data 类型:', typeof event.data);
        console.log('【IM】event.data 是否为数组:', Array.isArray(event.data));
      }
      
      if (messageList.length > 0) {
        console.log('【IM】解析到消息列表:', messageList);
        
        // 触发全局消息接收事件，让聊天页面可以监听
        window.dispatchEvent(new CustomEvent('imMessageReceived', {
          detail: {
            messages: messageList,
            timestamp: Date.now(),
            eventType: 'MESSAGE_RECEIVED'
          }
        }));
      } else {
        console.log('【IM】消息列表为空，但事件已触发');
        
        // 即使消息列表为空，也触发事件，让聊天页面知道有事件发生
        window.dispatchEvent(new CustomEvent('imMessageReceived', {
          detail: {
            messages: [],
            timestamp: Date.now(),
            eventType: 'MESSAGE_RECEIVED_EMPTY'
          }
        }));
      }
    });

    // 监听UserSig过期事件
    chatInstance.on('onUserSigExpired', async () => {
      console.log('【IM】UserSig已过期事件触发，开始刷新...');
      const refreshSuccess = await this.refreshUserSig();
      if (refreshSuccess) {
        console.log('【IM】UserSig刷新成功，重新登录...');
        try {
          await chatInstance.login({
            userID: this.state.userId,
            userSig: this.state.userSig,
          });
          console.log('【IM】刷新后重新登录成功');
          
          // 触发全局事件，通知其他组件UserSig已刷新
          window.dispatchEvent(new CustomEvent('imUserSigRefreshed', {
            detail: { timestamp: Date.now() }
          }));
        } catch (error) {
          console.error('【IM】刷新后重新登录失败:', error);
          this.setError(`刷新后重新登录失败: ${error}`);
        }
      } else {
        console.error('【IM】UserSig刷新失败');
        this.setError('UserSig刷新失败，请重新登录');
      }
    });

    // 监听未读消息总数变化事件
    chatInstance.on(TencentCloudChat.EVENT.TOTAL_UNREAD_MESSAGE_COUNT_UPDATED, (event: any) => {
      console.log('【IM】未读消息总数变化:', event);
      const totalUnreadCount = event.data;
      console.log('【IM】当前未读消息总数:', totalUnreadCount);
      
      // 触发全局事件，通知消息页面更新未读数
      window.dispatchEvent(new CustomEvent('imUnreadCountChanged', {
        detail: {
          totalUnreadCount: totalUnreadCount,
          timestamp: Date.now()
        }
      }));
    });

    // 监听错误
    chatInstance.on('error', (event: any) => {
      console.error('【IM】错误:', event);
      this.setError(`IM错误: ${event.message}`);
    });
  }

  // 发送C2C消息
  async sendC2CMessage(toUserId: string, message: string): Promise<boolean> {
    // 清理toUserId，移除可能的C2C前缀
    let cleanToUserId = toUserId;
    if (toUserId.startsWith('C2C')) {
      cleanToUserId = toUserId.substring(3); // 移除 "C2C" 前缀
    }
    
    try {
      if (!this.state.chatInstance || !this.state.isLoggedIn) {
        this.setError('IM未登录');
        return false;
      }

      // 动态导入TencentCloudChat以获取TYPES常量
      const { default: TencentCloudChat } = await import('@tencentcloud/chat');
      
      console.log('【IM】发送消息参数:', {
        originalToUserId: toUserId,
        cleanToUserId: cleanToUserId,
        conversationType: TencentCloudChat.TYPES.CONV_C2C,
        payload: { text: message },
        message: message,
        messageLength: message.length
      });

      const messageInstance = this.state.chatInstance.createTextMessage({
        to: cleanToUserId,
        conversationType: TencentCloudChat.TYPES.CONV_C2C,
        payload: { text: message },
      });

      const res = await this.state.chatInstance.sendMessage(messageInstance);
      console.log('【IM】消息发送成功:', res);
      return true;
    } catch (error: any) {
      console.error('【IM】发送消息失败:', error);
      
      // 检查是否是UserSig过期错误
      if (error.message && error.message.includes('UserSig') && error.message.includes('expired')) {
        console.log('【IM】检测到UserSig过期，尝试自动刷新...');
        
        try {
          // 刷新UserSig
          const refreshSuccess = await this.refreshUserSig();
          if (refreshSuccess) {
            console.log('【IM】UserSig刷新成功，重新发送消息...');
            
            // 重新登录
            await this.state.chatInstance.login({
              userID: this.state.userId,
              userSig: this.state.userSig,
            });
            
            // 重新创建消息实例并发送
            const { default: TencentCloudChatRetry } = await import('@tencentcloud/chat');
            const retryMessageInstance = this.state.chatInstance.createTextMessage({
              to: cleanToUserId,
              conversationType: TencentCloudChatRetry.TYPES.CONV_C2C,
              payload: { text: message },
            });
            const retryRes = await this.state.chatInstance.sendMessage(retryMessageInstance);
            console.log('【IM】重新发送消息成功:', retryRes);
            return true;
          } else {
            console.error('【IM】UserSig刷新失败');
            this.setError('UserSig刷新失败，请重新登录');
            return false;
          }
        } catch (retryError: any) {
          console.error('【IM】重新发送消息失败:', retryError);
          this.setError(`重新发送失败: ${retryError.message}`);
          return false;
        }
      }
      
      this.setError(`发送失败: ${error.message || error}`);
      return false;
    }
  }

  // 发送群消息
  async sendGroupMessage(groupId: string, message: string): Promise<boolean> {
    try {
      if (!this.state.chatInstance || !this.state.isLoggedIn) {
        this.setError('IM未登录');
        return false;
      }
      // 确保就绪（避免 SDK_NOT_READY）
      const ready = await this.ensureIMReady();
      if (!ready) {
        this.setError('IM未就绪');
        return false;
      }
      const { default: TencentCloudChat } = await import('@tencentcloud/chat');
      const text = this.state.chatInstance.createTextMessage({
        to: groupId,
        conversationType: TencentCloudChat.TYPES.CONV_GROUP,
        payload: { text: message },
      });
      await this.state.chatInstance.sendMessage(text);
      return true;
    } catch (error: any) {
      // SDK_NOT_READY 重试一次
      if (String(error?.message || '').includes('SDK not ready') || String(error?.message || '').includes('SDK_NOT_READY')) {
        try {
          await this.waitForSDKReady(8000);
          const { default: TencentCloudChat } = await import('@tencentcloud/chat');
          const text = this.state.chatInstance!.createTextMessage({
            to: groupId,
            conversationType: TencentCloudChat.TYPES.CONV_GROUP,
            payload: { text: message },
          });
          await this.state.chatInstance!.sendMessage(text);
          return true;
        } catch {
          // 继续走下面的UserSig逻辑
        }
      }
      // UserSig过期重试
      if (String(error?.message || '').includes('UserSig') && String(error?.message || '').includes('expired')) {
        const ok = await this.refreshUserSig();
        if (ok) {
          await this.state.chatInstance!.login({ userID: this.state.userId, userSig: this.state.userSig });
          return this.sendGroupMessage(groupId, message);
        }
      }
      this.setError(`发送群消息失败: ${error?.message || error}`);
      return false;
    }
  }

  // 发送欢迎消息（同意好友申请后自动发送）
  private async sendWelcomeMessage(toUserId: string): Promise<void> {
    try {
      console.log('🎉 【IM】开始发送欢迎消息给新好友:', toUserId);
      
      // 确保IM状态正常
      const isReady = await this.ensureIMReady();
      if (!isReady) {
        console.warn('⚠️ 【IM】IM状态异常，跳过发送欢迎消息');
        return;
      }
      
      const welcomeMessage = '我们已经成功添加好友了！';
      const success = await this.sendC2CMessage(toUserId, welcomeMessage);
      
      if (success) {
        console.log('✅ 【IM】欢迎消息发送成功！');
      } else {
        console.warn('⚠️ 【IM】欢迎消息发送失败，但不影响好友申请流程');
      }
    } catch (error) {
      // 发送欢迎消息失败不应该影响好友申请的成功状态
      console.warn('⚠️ 【IM】发送欢迎消息异常:', error);
      console.log('✅ 【IM】继续执行好友申请流程，忽略欢迎消息发送失败');
    }
  }

  // 获取会话列表
  async getConversationList(): Promise<any[]> {
    try {
      if (!this.state.chatInstance) {
        this.setError('Chat实例未初始化');
        return [];
      }

      if (!this.state.isLoggedIn) {
        this.setError('IM未登录');
        return [];
      }

      // 等待SDK就绪
      if (!this.state.isSDKReady) {
        console.log('【IM】SDK未就绪，等待SDK_READY事件...');
        await this.waitForSDKReady();
      }

      console.log('【IM】开始获取会话列表...');
      
      // 添加重试机制，处理SDK状态不稳定问题
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries) {
        try {
          const res = await this.state.chatInstance.getConversationList();
          console.log('【IM】获取会话列表成功:', res);
          
          const conversationList = res.data.conversationList || [];
          
          // 如果获取到空列表，可能是SDK状态问题，重试一次
          if (conversationList.length === 0 && retryCount < maxRetries - 1) {
            retryCount++;
            console.log(`【IM】会话列表为空，第${retryCount}次重试...`);
            await new Promise(resolve => setTimeout(resolve, 1000)); // 等待1秒
            continue;
          }
          
          return conversationList;
        } catch (retryError) {
          retryCount++;
          console.error(`【IM】获取会话列表失败，第${retryCount}次重试:`, retryError);
          
          if (retryCount >= maxRetries) {
            throw retryError;
          }
          
          // 等待后重试
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
      
      return [];
    } catch (error) {
      console.error('【IM】获取会话列表失败:', error);
      this.setError(`获取失败: ${error}`);
      return [];
    }
  }

  // 获取群列表
  async getGroupList(): Promise<Array<{ groupID: string; name: string; faceUrl?: string }>> {
    console.groupCollapsed('【IM】getGroupList 调用');
    try {
      // 确保就绪
      const ok = await this.ensureIMReady();
      if (!ok) {
        console.warn('【IM】SDK未就绪，无法获取群列表');
        return [];
      }

      const hasGetGroupList = !!(this.state.chatInstance as any)?.getGroupList;
      // const hasGetJoinedGroupList = !!(this.state.chatInstance as any)?.getJoinedGroupList;
      if (!hasGetGroupList) {
        console.warn('【IM】SDK 无群列表方法');
        return [];
      }

      let attempt = 0;
      const max = 3;
      while (attempt < max) {
        try {
          const res = hasGetGroupList
            ? await (this.state.chatInstance as any).getGroupList()
            : await (this.state.chatInstance as any).getJoinedGroupList();
          const list = (res?.data?.groupList || res?.data || []) as any[];
          console.log('【IM】getGroupList 原始数组数据:', list);
          const normalized = list.map(g => ({
            groupID: g?.groupID || g?.groupId || g?.group_id,
            name: g?.name || g?.groupName || '',
            faceUrl: g?.faceUrl || g?.avatar || g?.face_url || ''
          })).filter(i => i.groupID);
          console.groupEnd();
          return normalized;
        } catch (err: any) {
          const msg = String(err?.message || err || '');
          // UserSig过期：刷新并重试
          if (msg.includes('UserSig') && msg.includes('expire')) {
            const refreshed = await this.refreshUserSig();
            if (refreshed) {
              await this.state.chatInstance!.login({ userID: this.state.userId, userSig: this.state.userSig });
              await this.waitForSDKReady(8000).catch(() => undefined);
              continue;
            }
          }
          // SDK_NOT_READY：等就绪后重试
          if (msg.includes('SDK_NOT_READY') || msg.includes('not ready')) {
            await this.waitForSDKReady(8000).catch(() => undefined);
            attempt++;
            continue;
          }
          attempt++;
          if (attempt >= max) {
            throw err;
          }
          await new Promise(r => setTimeout(r, 300 * attempt));
        }
      }
      console.groupEnd();
      return [];
    } catch (e) {
      console.error('【IM】getGroupList 失败:', e);
      console.groupEnd();
      return [];
    }
  }

  // 获取好友列表（来自腾讯 IM 好友关系）
  async getFriendList(): Promise<any[]> {
    console.groupCollapsed('【IM】getFriendList 调用');
    console.log('当前IM状态:', this.getCurrentState());
    
    try {
      if (!this.state.chatInstance) {
        console.warn('【IM】Chat实例未初始化，尝试初始化...');
        const initSuccess = await this.initializeFromStorage() && await this.initializeIM();
        if (!initSuccess) {
          this.setError('Chat实例未初始化');
          return [];
        }
      }
      
      if (!this.state.isLoggedIn) {
        console.warn('【IM】IM未登录，尝试登录...');
        const ok = await this.loginIM();
        if (!ok) {
          this.setError('IM登录失败');
          return [];
        }
      }
      
      if (!this.state.isSDKReady) {
        console.warn('【IM】SDK未就绪，等待SDK_READY...');
        await this.waitForSDKReady();
      }

      console.time('【IM】getFriendList 耗时');
      
      // sig过期重新登录后的重试逻辑
      let imResponse;
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries) {
        try {
          // 按官方文档调用：chat.getFriendList()
          imResponse = await this.state.chatInstance.getFriendList();
          console.log(`【IM】getFriendList 第${retryCount + 1}次调用成功:`, imResponse);
          
          // 检查返回数据是否有效
          const friendList = imResponse?.data || [];
          if (friendList.length > 0 || retryCount === maxRetries - 1) {
            // 如果有数据或者是最后一次重试，就使用这个结果
            break;
          } else {
            console.warn(`【IM】getFriendList 第${retryCount + 1}次调用返回空数据，准备重试...`);
            retryCount++;
            if (retryCount < maxRetries) {
              // 等待一段时间后重试
              await new Promise(resolve => setTimeout(resolve, 1000));
            }
          }
        } catch (error) {
          console.error(`【IM】getFriendList 第${retryCount + 1}次调用失败:`, error);
          retryCount++;
          if (retryCount < maxRetries) {
            // 等待一段时间后重试
            await new Promise(resolve => setTimeout(resolve, 1000));
          } else {
            throw error; // 最后一次重试失败，抛出异常
          }
        }
      }
      
      console.timeEnd('【IM】getFriendList 耗时');
      
      console.log('【IM】getFriendList 最终返回:', imResponse);
      console.dir(imResponse, { depth: null });
      
      // 按官方文档解析：imResponse.data
      const friendList = imResponse?.data || [];
      console.log('【IM】解析后的好友列表:', friendList);
      console.log('【IM】好友数量:', Array.isArray(friendList) ? friendList.length : 0);
      
      if (!Array.isArray(friendList)) {
        console.warn('【IM】好友列表不是数组格式:', typeof friendList);
        return [];
      }
      
      return friendList;
    } catch (error: any) {
      console.error('【IM】获取好友列表失败:', error);
      console.error('错误详情:', {
        message: error.message,
        code: error.code,
        stack: error.stack,
      });
      this.setError(`获取好友列表失败: ${error.message}`);
      return [];
    } finally {
      console.groupEnd();
    }
  }

  // 同意好友申请
  async acceptFriendApplication(userID: string, remark?: string): Promise<boolean> {
    console.groupCollapsed('【IM】acceptFriendApplication 调用');
    console.log('当前IM状态:', this.getCurrentState());
    console.log('同意好友申请参数:', { userID, remark });
    
    try {
      if (!this.state.chatInstance) {
        console.warn('【IM】Chat实例未初始化，尝试初始化...');
        const initSuccess = await this.initializeFromStorage() && await this.initializeIM();
        if (!initSuccess) {
          this.setError('Chat实例未初始化');
          return false;
        }
      }
      
      if (!this.state.isLoggedIn) {
        console.warn('【IM】IM未登录，尝试登录...');
        const ok = await this.loginIM();
        if (!ok) {
          this.setError('IM登录失败');
          return false;
        }
      }
      
      if (!this.state.isSDKReady) {
        console.warn('【IM】SDK未就绪，等待SDK_READY...');
        await this.waitForSDKReady();
      }

      // 动态导入TencentCloudChat以获取TYPES常量
      const { default: TencentCloudChat } = await import('@tencentcloud/chat');

      // 先获取SDK内部的好友申请列表，看看是否有对应的申请
      console.log('【IM】先获取SDK内部的好友申请列表...');
      try {
        const sdkApplicationList = await this.state.chatInstance.getFriendApplicationList();
        console.log('【IM】SDK内部好友申请列表:', sdkApplicationList);
        console.log('【IM】SDK内部申请列表数据:', sdkApplicationList?.data);
        
        if (sdkApplicationList?.data?.friendApplicationList) {
          const targetApplication = sdkApplicationList.data.friendApplicationList.find((app: any) => app.userID === userID);
          console.log('【IM】在SDK申请列表中查找目标申请:', { userID, found: !!targetApplication, targetApplication });
        }
      } catch (error) {
        console.warn('【IM】获取SDK好友申请列表失败:', error);
      }

      console.time('【IM】acceptFriendApplication 耗时');
      
      // 检查chatInstance是否有acceptFriendApplication方法
      console.log('【IM】chatInstance方法列表:', Object.getOwnPropertyNames(this.state.chatInstance));
      console.log('【IM】chatInstance原型方法:', Object.getOwnPropertyNames(Object.getPrototypeOf(this.state.chatInstance)));
      console.log('【IM】acceptFriendApplication方法存在:', typeof this.state.chatInstance.acceptFriendApplication);
      
      // 按官方文档调用：chat.acceptFriendApplication()
      // userID 应该是发起申请的人的ID
      console.log('【IM】调用acceptFriendApplication参数:', {
        userID,
        remark: remark || '',
        type: TencentCloudChat.TYPES.SNS_APPLICATION_AGREE_AND_ADD
      });
      
      const imResponse = await this.state.chatInstance.acceptFriendApplication({
        userID,
        remark: remark || '',
        type: TencentCloudChat.TYPES.SNS_APPLICATION_AGREE_AND_ADD // 同意并添加为双向好友
      });
      console.timeEnd('【IM】acceptFriendApplication 耗时');
      
      console.log('【IM】acceptFriendApplication 原始返回:', imResponse);
      console.dir(imResponse, { depth: null });
      
      // 检查返回结果 - 更宽松的判断逻辑
      
      // 如果没有抛出异常，且SDK调用完成，就认为操作成功
      // 因为SDK内部会处理好友关系，即使返回格式不符合预期，操作可能已经成功
      if (imResponse !== undefined && imResponse !== null) {
        console.log('✅ 【IM】同意好友申请成功！');
        console.log('✅ 【IM】返回数据:', imResponse);
        console.log('✅ 【IM】将触发好友申请列表更新事件');
        
        // 自动发送欢迎消息
        await this.sendWelcomeMessage(userID);
        
        return true;
      } else {
        console.warn('⚠️ 【IM】同意好友申请返回undefined，但SDK调用完成');
        console.log('✅ 【IM】假设操作成功（SDK内部已处理）');
        
        // 即使返回undefined，也尝试发送欢迎消息
        await this.sendWelcomeMessage(userID);
        
        return true;
      }
    } catch (error: any) {
      console.error('【IM】同意好友申请失败:', error);
      console.error('错误详情:', {
        message: error.message,
        code: error.code,
        stack: error.stack,
      });
      
      // 检查是否是申请不存在的错误（30614）
      if (error.code === 30614 || (error.message && error.message.includes('FriendResponse_Pendency_Not_Exist'))) {
        console.log('✅ 【IM】申请已不存在，可能已被处理或撤回，按成功处理');
        console.log('✅ 【IM】这种情况通常表示申请已经被处理过了');
        
        // 尝试发送欢迎消息（如果申请确实被处理了）
        await this.sendWelcomeMessage(userID);
        
        // 触发好友列表更新事件
        window.dispatchEvent(new CustomEvent('friendListUpdated', { 
          detail: { 
            timestamp: Date.now(),
            reason: 'application_already_processed'
          } 
        }));
        
        return true;
      }
      
      this.setError(`同意好友申请失败: ${error.message}`);
      return false;
    } finally {
      console.groupEnd();
    }
  }

  // 拒绝好友申请
  async refuseFriendApplication(userID: string): Promise<boolean> {
    console.groupCollapsed('【IM】refuseFriendApplication 调用');
    console.log('当前IM状态:', this.getCurrentState());
    console.log('拒绝好友申请参数:', { userID });
    
    try {
      if (!this.state.chatInstance) {
        console.warn('【IM】Chat实例未初始化，尝试初始化...');
        const initSuccess = await this.initializeFromStorage() && await this.initializeIM();
        if (!initSuccess) {
          this.setError('Chat实例未初始化');
          return false;
        }
      }
      
      if (!this.state.isLoggedIn) {
        console.warn('【IM】IM未登录，尝试登录...');
        const ok = await this.loginIM();
        if (!ok) {
          this.setError('IM登录失败');
          return false;
        }
      }
      
      if (!this.state.isSDKReady) {
        console.warn('【IM】SDK未就绪，等待SDK_READY...');
        await this.waitForSDKReady();
      }

      // 构建SDK调用参数
      const sdkParams = {
        userID
      };
      
      console.log('【IM】refuseFriendApplication SDK调用参数:', sdkParams);
      console.log('【IM】参数验证:', {
        userID: sdkParams.userID,
      });

      console.time('【IM】refuseFriendApplication 耗时');
      // 按官方文档调用：chat.refuseFriendApplication()
      const imResponse = await this.state.chatInstance.refuseFriendApplication(sdkParams);
      console.timeEnd('【IM】refuseFriendApplication 耗时');
      
      console.log('【IM】refuseFriendApplication 原始返回:', imResponse);
      console.dir(imResponse, { depth: null });
      
      // 成功后会触发 FRIEND_APPLICATION_LIST_UPDATED 事件
      console.log('【IM】拒绝好友申请成功，将触发好友申请列表更新事件');
      return true;
    } catch (error: any) {
      console.error('【IM】拒绝好友申请失败:', error);
      console.error('错误详情:', {
        message: error.message,
        code: error.code,
        stack: error.stack,
      });
      this.setError(`拒绝好友申请失败: ${error.message}`);
      return false;
    } finally {
      console.groupEnd();
    }
  }

  // 通过 IM ID 拉取用户资料（昵称、头像等）
  async getUserProfileByImId(targetImId: string): Promise<{
    imId: string;
    nickname: string;
    avatar: string;
    signature?: string;
    gender?: any;
  } | null> {
    try {
      console.log('【IM】getUserProfileByImId 调用开始', {
        targetImId,
        hasInstance: !!this.state.chatInstance,
        isLoggedIn: this.state.isLoggedIn,
        isSDKReady: this.state.isSDKReady,
      });

      // 若实例不存在，尝试从本地恢复并初始化
      if (!this.state.chatInstance) {
        console.log('【IM】无实例，尝试从本地恢复并初始化...');
        const restored = await this.initializeFromStorage();
        if (restored) {
          await this.initializeIM();
        }
      }

      // 若未登录，尝试登录
      if (!this.state.isLoggedIn) {
        console.log('【IM】未登录，尝试执行登录...');
        const loginOk = await this.loginIM();
        if (!loginOk) {
          this.setError('IM未登录');
          console.warn('【IM】登录失败，终止资料拉取');
          return null;
        }
      }

      // 确保 SDK 就绪
      if (!this.state.isSDKReady) {
        console.log('【IM】SDK未就绪，等待SDK_READY...');
        await this.waitForSDKReady();
      }

      console.groupCollapsed('【IM】getUserProfile 调用');
      console.time('【IM】getUserProfile 耗时');
      const res = await this.state.chatInstance.getUserProfile({
        userIDList: [targetImId],
      });
      console.timeEnd('【IM】getUserProfile 耗时');
      // 完整打印返回（保持原始结构）
      console.log('【IM】getUserProfile 返回对象:', res);
      console.dir(res, { depth: null });
      // 同时打印关键字段预览
      try {
        const preview = {
          code: (res as any)?.code,
          dataType: typeof (res as any)?.data,
          dataLen: Array.isArray((res as any)?.data) ? (res as any)?.data?.length : undefined,
          first: Array.isArray((res as any)?.data) ? (res as any)?.data?.[0] : undefined,
        };
        console.log('【IM】getUserProfile 关键字段预览:', preview);
      } catch (e) {
        console.warn('【IM】getUserProfile 关键字段预览失败:', e);
      }
      console.groupEnd();
      const profile = res?.data?.[0];
      if (!profile) return null;

      return {
        imId: targetImId,
        nickname: profile.nick || '',
        avatar: profile.avatar || '',
        signature: profile.selfSignature || '',
        gender: profile.gender,
      };
    } catch (error: any) {
      console.groupCollapsed('【IM】获取用户资料失败');
      console.error('错误对象:', error);
      console.error('错误message:', error?.message);
      console.error('错误code:', error?.code);
      console.error('错误stack:', error?.stack);
      console.groupEnd();
      this.setError(`获取用户资料失败: ${error}`);
      return null;
    }
  }

  // 申请好友（严格按文档参数）
  async addFriend(targetUserId: string, addWording?: string, remark?: string, groupName?: string): Promise<any> {
    console.groupCollapsed('【IM】addFriend 调用');
    console.log('【IM】addFriend 参数:', { targetUserId, addWording, remark, groupName });

    try {
      if (!this.state.chatInstance) {
        const initSuccess = await this.initializeIM();
        if (!initSuccess) {
          throw new Error('IM初始化失败');
        }
      }

      if (!this.state.isLoggedIn) {
        const ok = await this.loginIM();
        if (!ok) {
          throw new Error('IM登录失败');
        }
      }

      if (!this.state.isSDKReady) {
        await this.waitForSDKReady();
      }

      // SDK 常量兜底
      const TYPES = (this.state.chatInstance as any)?.TYPES || (globalThis as any)?.TencentCloudChat?.TYPES || {};
      const bothType = TYPES.SNS_ADD_TYPE_BOTH || 'SNS_ADD_TYPE_BOTH';

      // 构建完整的SDK调用参数
      const sdkParams = {
        to: targetUserId,
        source: 'AddSource_Type_H5',
        wording: addWording || '',
        type: bothType,
        remark,
        groupName,
      };
      
      console.log('【IM】SDK调用参数详情:', sdkParams);
      console.log('【IM】参数验证:', {
        to: sdkParams.to,
        source: sdkParams.source,
        wording: sdkParams.wording,
        type: sdkParams.type,
        remark: sdkParams.remark,
        groupName: sdkParams.groupName,
      });

      console.time('【IM】addFriend 耗时');
      const imResponse = await this.state.chatInstance.addFriend(sdkParams);
      console.timeEnd('【IM】addFriend 耗时');

      console.log('【IM】addFriend 原始返回:', imResponse);
      console.groupEnd();

      return imResponse;
    } catch (error: any) {
      console.error('【IM】addFriend 失败:', error);
      console.groupEnd();
      throw error;
    }
  }

  // 获取好友申请列表
  async getFriendApplicationList(): Promise<any[]> {
    console.groupCollapsed('【IM】getFriendApplicationList 调用');

    try {
      if (!this.state.chatInstance) {
        const initSuccess = await this.initializeIM();
        if (!initSuccess) {
          throw new Error('IM初始化失败');
        }
      }

      if (!this.state.isLoggedIn) {
        const ok = await this.loginIM();
        if (!ok) {
          throw new Error('IM登录失败');
        }
      }

      if (!this.state.isSDKReady) {
        await this.waitForSDKReady();
      }

      console.time('【IM】getFriendApplicationList 耗时');
      const imResponse = await this.state.chatInstance.getFriendApplicationList();
      console.timeEnd('【IM】getFriendApplicationList 耗时');

      console.log('【IM】getFriendApplicationList 原始返回:', imResponse);
      console.groupEnd();

      if (imResponse && imResponse.data && Array.isArray(imResponse.data.friendApplicationList)) {
        return imResponse.data.friendApplicationList;
      }
      return [];
    } catch (error: any) {
      console.error('【IM】getFriendApplicationList 失败:', error);
      console.groupEnd();
      throw error;
    }
  }

  // 删除好友（默认双向删除）
  async deleteFriend(userID: string): Promise<any> {
    console.groupCollapsed('【IM】deleteFriend 调用');
    console.log('【IM】deleteFriend 参数:', { userID });

    try {
      if (!this.state.chatInstance) {
        const initSuccess = await this.initializeIM();
        if (!initSuccess) {
          throw new Error('IM初始化失败');
        }
      }

      if (!this.state.isLoggedIn) {
        const ok = await this.loginIM();
        if (!ok) {
          throw new Error('IM登录失败');
        }
      }

      if (!this.state.isSDKReady) {
        await this.waitForSDKReady();
      }

      const TYPES = (this.state.chatInstance as any)?.TYPES || (globalThis as any)?.TencentCloudChat?.TYPES || {};
      const bothDelete = TYPES.SNS_DELETE_TYPE_BOTH || 'SNS_DELETE_TYPE_BOTH';

      // 构建SDK调用参数
      const sdkParams = {
        userIDList: [userID],
        type: bothDelete,
      };
      
      console.log('【IM】deleteFriend SDK调用参数:', sdkParams);
      console.log('【IM】参数验证:', {
        userIDList: sdkParams.userIDList,
        type: sdkParams.type,
      });

      console.time('【IM】deleteFriend 耗时');
      const imResponse = await this.state.chatInstance.deleteFriend(sdkParams);
      console.timeEnd('【IM】deleteFriend 耗时');

      console.log('【IM】deleteFriend 原始返回:', imResponse);
      console.groupEnd();

      return imResponse;
    } catch (error: any) {
      console.error('【IM】deleteFriend 失败:', error);
      console.groupEnd();
      throw error;
    }
  }

  // 获取当前用户资料（检查allowType设置）
  async getMyProfile(): Promise<any> {
    console.groupCollapsed('【IM】getMyProfile 调用');
    
    try {
      if (!this.state.chatInstance) {
        const initSuccess = await this.initializeIM();
        if (!initSuccess) {
          throw new Error('IM初始化失败');
        }
      }

      if (!this.state.isLoggedIn) {
        const ok = await this.loginIM();
        if (!ok) {
          throw new Error('IM登录失败');
        }
      }

      if (!this.state.isSDKReady) {
        await this.waitForSDKReady();
      }

      console.time('【IM】getMyProfile 耗时');
      const imResponse = await this.state.chatInstance.getMyProfile();
      console.timeEnd('【IM】getMyProfile 耗时');

      console.log('【IM】getMyProfile 原始返回:', imResponse);
      console.log('【IM】当前用户allowType设置:', imResponse?.data?.allowType);
      
      // 检查allowType设置
      const allowType = imResponse?.data?.allowType;
      if (allowType === 'ALLOW_TYPE_ALLOW_ANY') {
        console.warn('⚠️ 【IM】当前用户设置为"允许任何人添加好友"，不会产生好友申请记录！');
        console.warn('⚠️ 【IM】这就是为什么getFriendApplicationList()返回空的原因！');
      } else {
        console.log('✅ 【IM】当前用户需要确认好友申请，会产生申请记录');
      }
      
      console.groupEnd();
      return imResponse;
    } catch (error: any) {
      console.error('【IM】getMyProfile 失败:', error);
      console.groupEnd();
      throw error;
    }
  }

  // 重置状态
  reset() {
    runInAction(() => {
      this.state = {
        isInitialized: false,
        isLoggedIn: false,
        isSDKReady: false,
        sdkAppId: '',
        userId: '',
        userSig: '',
        chatInstance: null,
        error: null,
        // 在线时长统计
        loginTime: null,
        totalOnlineTime: 0,
        sessionOnlineTime: 0,
      };
    });
  }

  // 获取当前状态
  getCurrentState(): IMState {
    return { ...this.state };
  }

  // 检查是否已配置
  get isConfigured(): boolean {
    return !!(this.state.sdkAppId && this.state.userId && this.state.userSig);
  }

  // 检查并确保IM状态正常（统一方法）
  async ensureIMReady(): Promise<boolean> {
    try {
      console.log('【IM】开始状态检查...');
      console.log('【IM】当前状态:', this.getCurrentState());
      
      // 检查基本状态
      if (!this.state.isInitialized) {
        console.log('【IM】未初始化，开始初始化...');
        const initSuccess = await this.initializeFromStorage() && await this.initializeIM();
        if (!initSuccess) {
          console.error('【IM】初始化失败');
          return false;
        }
      }

      if (!this.state.isLoggedIn) {
        console.log('【IM】未登录，开始登录...');
        const loginResult = await this.loginIM();
        if (!loginResult) {
          console.error('【IM】登录失败');
          return false;
        }
      }

      // 等待SDK就绪
      if (!this.state.isSDKReady) {
        console.log('【IM】等待SDK就绪...');
        let retryCount = 0;
        while (!this.state.isSDKReady && retryCount < 10) {
          await new Promise(resolve => setTimeout(resolve, 500));
          retryCount++;
        }
        
        if (!this.state.isSDKReady) {
          console.error('【IM】SDK就绪超时');
          return false;
        }
      }

      // sig过期重新登录后的额外等待和验证
      // 如果刚刚完成登录，需要额外等待SDK内部状态同步
      if (this.state.isLoggedIn && this.state.isSDKReady) {
        console.log('【IM】登录状态正常，等待SDK内部状态完全同步...');
        await new Promise(resolve => setTimeout(resolve, 1000)); // 额外等待1秒
        
        // 验证SDK是否真正可用（通过尝试获取一个简单的状态）
        try {
          if (this.state.chatInstance) {
            // 尝试获取SDK版本信息来验证SDK是否真正可用
            const sdkVersion = this.state.chatInstance.getVersion?.();
            console.log('【IM】SDK版本验证:', sdkVersion);
          }
        } catch (error) {
          console.warn('【IM】SDK状态验证失败，但继续执行:', error);
        }
      }

      console.log('【IM】状态检查通过');
      console.log('【IM】最终状态:', this.getCurrentState());
      return true;
    } catch (error: any) {
      console.error('【IM】状态检查失败:', error.message || error);
      return false;
    }
  }

  // 获取聊天历史记录
  async getChatHistory(conversationID: string, count: number = 20): Promise<any[]> {
    console.group('【IM】获取聊天历史记录');
    console.log('会话ID:', conversationID);
    console.log('获取数量:', count);
    
    try {
      if (!this.state.chatInstance || !this.state.isLoggedIn) {
        console.error('【IM】IM未登录，无法获取历史记录');
        return [];
      }

      // 确保IM状态正常
      let isReady = await this.ensureIMReady();
      if (!isReady) {
        console.warn('【IM】SDK未就绪，开始等待SDK_READY...');
        await this.waitForSDKReady(8000).catch(() => undefined);
        isReady = this.state.isSDKReady;
      }
      if (!isReady) {
        console.error('【IM】IM状态异常，无法获取历史记录');
        return [];
      }

      console.time('【IM】getChatHistory 耗时');
      
      // 先尝试获取会话资料，首次打开某些会话时可避免拉取失败
      try {
        if (this.state.chatInstance.getConversationProfile) {
          await this.state.chatInstance.getConversationProfile(conversationID);
        } else {
          await this.state.chatInstance.getConversationList();
        }
      } catch (e) {
        console.warn('【IM】预热会话失败，但继续尝试拉取历史:', e);
      }

      // 带重试的历史拉取逻辑
      const tryFetch = async (): Promise<any[]> => {
        // 动态导入TencentCloudChat以获取类型常量
        const { default: TencentCloudChat } = await import('@tencentcloud/chat');
        
        // 判断会话类型
        let conversationType = TencentCloudChat.TYPES.CONV_C2C; // 默认C2C
        if (conversationID.startsWith('GROUP')) {
          conversationType = TencentCloudChat.TYPES.CONV_GROUP;
        }
        
        console.log('【IM】getMessageList 参数:', {
          conversationID,
          conversationType,
          count,
          nextReqMessageID: ''
        });
        
        const result = await this.state.chatInstance.getMessageList({
          conversationID: conversationID,
          conversationType: conversationType,
          count: count,
          nextReqMessageID: ''
        });
        return result?.data?.messageList || [];
      };

      let messageList: any[] = [];
      let attempt = 0;
      const maxAttempts = 3;
      while (attempt < maxAttempts) {
        try {
          messageList = await tryFetch();
          break;
        } catch (err: any) {
          const msg = String(err?.message || err || '');
          console.warn(`【IM】拉取历史失败，第${attempt + 1}次:`, err);

          // UserSig过期：刷新后重登并重试
          if (msg.includes('UserSig') && msg.includes('Expire')) {
            console.log('【IM】检测到UserSig过期，自动刷新并重试…');
            const ok = await this.refreshUserSig();
            if (ok) {
              await this.state.chatInstance.login({ userID: this.state.userId, userSig: this.state.userSig });
              await this.waitForSDKReady(8000).catch(() => undefined);
            } else {
              throw err;
            }
          }

          // SDK_NOT_READY 或内部未同步：等待后重试
          if (msg.includes('SDK_NOT_READY') || msg.includes('not ready')) {
            await new Promise(r => setTimeout(r, 500 * (attempt + 1)));
          } else {
            // 其他错误短暂等待后再试
            await new Promise(r => setTimeout(r, 300));
          }
        }
        attempt++;
      }
      
      console.timeEnd('【IM】getChatHistory 耗时');
      console.log('【IM】历史消息数量:', messageList.length);
      console.log('【IM】历史消息详情:', messageList);
      
      console.groupEnd();
      return messageList;
      
    } catch (error: any) {
      console.error('【IM】获取历史记录失败:', error);
      console.groupEnd();
      return [];
    }
  }

  // 标记消息为已读
  async setMessageRead(conversationID: string): Promise<boolean> {
    console.group('【IM】标记消息已读');
    console.log('会话ID:', conversationID);
    
    try {
      if (!this.state.chatInstance || !this.state.isLoggedIn) {
        console.error('【IM】IM未登录，无法标记已读');
        return false;
      }

      // 确保IM状态正常
      const isReady = await this.ensureIMReady();
      if (!isReady) {
        console.error('【IM】IM状态异常，无法标记已读');
        return false;
      }

      // 动态导入TencentCloudChat以获取类型常量
      const { default: TencentCloudChat } = await import('@tencentcloud/chat');
      
      console.time('【IM】setMessageRead 耗时');
      
      // 调用腾讯云IM SDK标记消息已读
      const result = await this.state.chatInstance.setMessageRead({
        conversationID: conversationID,
        conversationType: TencentCloudChat.TYPES.CONV_C2C
      });
      
      console.timeEnd('【IM】setMessageRead 耗时');
      console.log('【IM】标记已读结果:', result);
      
      console.groupEnd();
      return true;
      
    } catch (error: any) {
      console.error('【IM】标记已读失败:', error);
      console.groupEnd();
      return false;
    }
  }

  // 获取群组详细信息
  async getGroupProfile(groupId: string): Promise<{
    groupID: string;
    name: string;
    faceUrl?: string;
    owner?: string;
    memberCount?: number;
    maxMemberCount?: number;
    introduction?: string;
    notification?: string;
    type?: string;
  } | null> {
    console.groupCollapsed('【IM】getGroupProfile 调用');
    try {
      const ok = await this.ensureIMReady();
      if (!ok) {
        console.warn('【IM】SDK未就绪，无法获取群组资料');
        return null;
      }

      if (!this.state.chatInstance?.getGroupProfile) {
        console.warn('【IM】SDK 无群组资料方法');
        return null;
      }

      const res = await this.state.chatInstance.getGroupProfile({
        groupID: groupId
      });

      console.log('【IM】getGroupProfile 原始返回:', res);

      // 尝试多种可能的数据结构
      const profile = res?.data?.groupProfile || res?.data?.group || res?.data;
      if (!profile) {
        console.warn('【IM】群组资料为空');
        return null;
      }

      console.log('【IM】解析后的群组资料:', profile);

      const result = {
        groupID: profile.groupID || groupId,
        name: profile.name || profile.groupName || '群聊',
        faceUrl: profile.faceUrl || profile.avatar || '',
        owner: profile.owner || profile.groupOwner,
        memberCount: profile.memberCount || profile.memberNum,
        maxMemberCount: profile.maxMemberCount || profile.maxMemberNum,
        introduction: profile.introduction || profile.groupIntroduction,
        notification: profile.notification || profile.groupNotification,
        type: profile.type || profile.groupType,
        createTime: profile.createTime || profile.create_time || profile.createdAt || profile.createTimeStamp || profile.time
      };

      console.log('【IM】群组资料时间字段检查:', {
        createTime: profile.createTime,
        create_time: profile.create_time,
        createdAt: profile.createdAt,
        createTimeStamp: profile.createTimeStamp,
        time: profile.time,
        最终createTime: result.createTime
      });

      console.groupEnd();
      return result;
    } catch (e) {
      console.error('【IM】getGroupProfile 失败:', e);
      console.groupEnd();
      return null;
    }
  }

  // 获取群组成员列表
  async getGroupMemberList(groupId: string): Promise<Array<{
    userID: string;
    nick?: string;
    avatar?: string;
    role?: string;
    joinTime?: number;
  }>> {
    console.groupCollapsed('【IM】getGroupMemberList 调用');
    try {
      const ok = await this.ensureIMReady();
      if (!ok) {
        console.warn('【IM】SDK未就绪，无法获取群成员列表');
        return [];
      }

      if (!this.state.chatInstance?.getGroupMemberList) {
        console.warn('【IM】SDK 无群成员列表方法');
        return [];
      }

      const res = await this.state.chatInstance.getGroupMemberList({
        groupID: groupId,
        count: 100, // 获取前100个成员
        offset: 0
      });

      console.log('【IM】getGroupMemberList 原始返回:', res);

      const members = res?.data?.memberList || [];
      const result = members.map((member: any) => ({
        userID: member.userID || member.user_id,
        nick: member.nick || member.nickname,
        avatar: member.avatar || member.face_url,
        role: member.role || member.memberRole, // Owner, Admin, Member
        joinTime: member.joinTime || member.join_time
      }));

      console.groupEnd();
      return result;
    } catch (e) {
      console.error('【IM】getGroupMemberList 失败:', e);
      console.groupEnd();
      return [];
    }
  }

  // 判断用户在群组中的角色
  async getUserRoleInGroup(groupId: string): Promise<'owner' | 'admin' | 'member' | null> {
    try {
      const members = await this.getGroupMemberList(groupId);
      const currentUserId = this.state.userId;
      
      const userMember = members.find(m => m.userID === currentUserId);
      if (!userMember) return null;

      const role = userMember.role?.toLowerCase();
      if (role === 'owner') return 'owner';
      if (role === 'admin') return 'admin';
      return 'member';
    } catch (e) {
      console.error('【IM】获取用户角色失败:', e);
      return null;
    }
  }

  // 清空聊天记录
  async clearHistoryMessage(conversationID: string): Promise<boolean> {
    console.groupCollapsed('【IM】clearHistoryMessage 调用');
    try {
      const ok = await this.ensureIMReady();
      if (!ok) {
        console.warn('【IM】SDK未就绪，无法清空消息');
        return false;
      }

      if (!this.state.chatInstance?.clearHistoryMessage) {
        console.warn('【IM】SDK 无清空消息方法');
        return false;
      }

      console.log('【IM】清空会话消息:', conversationID);
      
      await this.state.chatInstance.clearHistoryMessage(conversationID);
      
      console.log('【IM】清空消息成功');
      console.groupEnd();
      return true;
    } catch (e) {
      console.error('【IM】clearHistoryMessage 失败:', e);
      console.groupEnd();
      return false;
    }
  }

  // 调试方法：检查IM状态并输出详细信息
  async debugIMStatus(): Promise<void> {
    console.group('🔍 【IM】状态调试信息');
    console.log('当前状态:', this.getCurrentState());
    console.log('是否已配置:', this.isConfigured);
    console.log('localStorage中的LOGIN_SITE_INFO:', localStorage.getItem('LOGIN_SITE_INFO'));
    console.log('localStorage中的LOGIN_MEMBER_INFO:', localStorage.getItem('LOGIN_MEMBER_INFO'));
    
    if (this.state.chatInstance) {
      console.log('Chat实例存在:', !!this.state.chatInstance);
      try {
        const version = this.state.chatInstance.getVersion?.();
        console.log('SDK版本:', version);
      } catch (e) {
        console.log('获取SDK版本失败:', e);
      }
    } else {
      console.log('Chat实例不存在');
    }
    
    console.groupEnd();
  }
}

// 创建单例实例
const imStore = new IMStore();

export default imStore;
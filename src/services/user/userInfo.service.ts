/**
 * 用户信息相关服务
 * @description 获取用户基本信息
 */

import { request } from '@/utils/request';

export interface UserInfo {
  id: string;
  im_id: string;
  nickname: string;
  avatar: string;
  phone?: string;
  email?: string;
  remark?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * 获取当前用户信息
 * @returns Promise<UserInfo | null>
 */
export const getUserInfo = async (): Promise<UserInfo | null> => {
  try {
    const result = await request({
      url: '/v1/chat/user/info',
      method: 'post'
    });
    
    if (result && result.data) {
      return result.data;
    }
    return null;
  } catch (error) {
    console.error('获取用户信息失败:', error);
    return null;
  }
};

/**
 * 获取指定用户信息
 * @param userId 用户ID
 * @returns Promise<UserInfo | null>
 */
// 注意跨用户资料需自行使用 IM SDK: chat.getUserProfile。。。。。。。

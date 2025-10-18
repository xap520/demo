import { request } from '../../utils/request';

// 查询好友申请记录请求参数
export interface FindRequestFriendRequest {
  page?: number; // 页码
  page_size?: number; // 每页大小
  content?: string; // 搜索内容 用户ID,或者用户登录账号
}

// 好友申请记录项
export interface FriendRequestItem {
  user_id: string; // 用户ID,当type为1时:userID为申请发起方的ID,当type为2时:userID为申请接收方的ID
  im_id: string; // 用户imID,当type为1时:ImId为申请发起方的ID,当type为2时:ImId为申请接收方的ID
  face_url: string; // 头像
  nickname: string; // 好友申请昵称
  source: string; // 好友申请来源
  wording: string; // 附言信息
  type: number; // 申请类型,1:我发起的,2:我收到的
  status: number; // 申请状态,1:待处理,2:已同意,3:已拒绝,4:已过期
  created_at: number; // 申请时间戳
}

// 查询好友申请记录响应
export interface FindRequestFriendResponse {
  un_read_count: number; // 好友申请的未读数
  t: number; // 总条数
  list: FriendRequestItem[]; // 列表数据
  s: number; // 每页条数
}

/**
 * 查询好友申请记录
 */
export const findRequestFriend = async (params: FindRequestFriendRequest): Promise<FindRequestFriendResponse | null> => {
  try {
    console.log('🔍 调用查询好友申请记录接口:', params);

    const result = await request({
      url: '/v1/find_request_friend',
      method: 'post',
      data: {
        page: params.page || 1,
        page_size: params.page_size || 20,
        content: params.content || ''
      },
      showTips: true
    });

    if (result && result.data) {
      console.log('📋 查询好友申请记录响应:', result);
      // 返回data字段中的数据
      return result.data;
    } else {
      console.error('❌ 查询好友申请记录请求失败');
      return null;
    }
  } catch (error) {
    console.error('❌ 查询好友申请记录异常:', error);
    return null;
  }
};

// 审核通过好友申请请求参数
export interface ApplyFriendCheckRequest {
  im_id: string; // 申请用户IM账号
  remark?: string; // 好友备注
}

// 审核通过好友申请响应
export interface ApplyFriendCheckResponse {
  code: number; // 响应码
  message: string; // 响应消息
  status: boolean; // 操作状态
  trace_id?: string; // 追踪ID
}

/**
 * 审核通过好友申请
 */
export const applyFriendCheck = async (params: ApplyFriendCheckRequest): Promise<ApplyFriendCheckResponse | null> => {
  try {
    console.log('✅ 调用审核通过好友申请接口:', params);

    const result = await request({
      url: '/v1/apply_friend_check',
      method: 'post',
      data: {
        im_id: params.im_id,
        remark: params.remark || ''
      },
      showTips: true
    });

    if (result) {
      console.log('📋 审核通过好友申请响应:', result);
      return result;
    } else {
      console.error('❌ 审核通过好友申请请求失败');
      return null;
    }
  } catch (error) {
    console.error('❌ 审核通过好友申请异常:', error);
    return null;
  }
};

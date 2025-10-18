import { request } from '../../utils/request';

// 搜索好友请求参数
export interface SearchFriendRequest {
  content: string; // 用户ID, 或者用户登录账号
  scenario?: number; // 场景,1:搜索框,2:二维码,3:客服平台
}

// 搜索好友响应
export interface SearchFriendResponse {
  user_id: string; // 好友用户ID
  im_id: string; // 好友用户IM账号
  is_check: boolean; // 是否需要验证
}

// 申请添加好友请求参数
export interface ApplyAddFriendRequest {
  content: string; // 好友用户ID 或者用户账号
  remark?: string; // 好友备注
  source: string; // 加好友来源,和sdk保持一致
  wording?: string; // 附言信息
}

// 申请添加好友响应
export interface ApplyAddFriendResponse {
  code: number; // 响应码, 0:成功
  message: string; // 响应消息
  status: boolean; // 加好友状态, true:添加成功, false:添加失败
  trace_id?: string; // 追踪ID
}

/**
 * 搜索好友
 */
export const searchFriend = async (params: SearchFriendRequest): Promise<SearchFriendResponse | null> => {
  try {
    console.log('🔍 调用搜索好友接口:', params);

    const result = await request({
      url: '/v1/search_friend',
      method: 'post',
      data: {
        content: params.content,
        scenario: params.scenario || 1 // 默认搜索框场景
      },
      showTips: true
    });

    if (result && result.data) {
      console.log('📋 搜索好友响应:', result);
      // 返回data字段中的用户数据
      return result.data;
    } else {
      console.error('❌ 搜索好友请求失败');
      return null;
    }
  } catch (error) {
    console.error('❌ 搜索好友异常:', error);
    return null;
  }
};

/**
 * 申请添加好友
 */
export const applyAddFriend = async (params: ApplyAddFriendRequest): Promise<ApplyAddFriendResponse | null> => {
  try {
    console.log('🚀 调用申请添加好友接口:');
    console.log('📋 入参详情:', {
      content: params.content,
      remark: params.remark || '(空)',
      source: params.source,
      wording: params.wording || '(空)',
      contentLength: params.content?.length || 0,
      remarkLength: params.remark?.length || 0,
      sourceLength: params.source?.length || 0,
      wordingLength: params.wording?.length || 0
    });

    const result = await request({
      url: '/v1/apply_add_friend',
      method: 'post',
      data: params,
      showTips: true
    });

    if (result) {
      console.log('📋 申请添加好友响应:', result);
      console.log('📋 响应详情:', {
        code: result.code,
        message: result.message,
        status: result.status,
        hasData: !!result.data,
        dataKeys: result.data ? Object.keys(result.data) : '无data字段'
      });
      return result;
    } else {
      console.error('❌ 申请添加好友请求失败 - 返回null');
      return null;
    }
  } catch (error) {
    console.error('❌ 申请添加好友异常:', error);
    return null;
  }
};

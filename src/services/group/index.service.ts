import { request } from '@/utils/request';

export interface CreateGroupReq {
  im_ids: string[];
  group_name: string;
  face_url?: string; // 相对路径，可为空
  scenario?: number; // 1:普通, 2:客服
}

export interface CreateGroupRes {
  group_id: string;
}

export async function createGroup(data: CreateGroupReq): Promise<CreateGroupRes> {
  const res = await request({
    url: '/v1/create_group',
    method: 'post',
    data,
    showTips: true,
  });
  
  if (res && res.data && res.data.group_id) {
    return res.data;
  }
  
  throw new Error('创建群组失败');
}



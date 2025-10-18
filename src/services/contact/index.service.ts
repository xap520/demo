import { request } from '@/utils/request';

export type CustomerServiceItem = {
  user_id: string;
  account: string;
  nickname: string;
  face_url: string;
  im_id: string;
};

export type CustomerServiceListResp = {
  list: CustomerServiceItem[];
};

export async function fetchCustomerServiceList(): Promise<CustomerServiceItem[]> {
  const res = await request({
    url: '/v1/platform/address_book/customer_service/get',
    method: 'post',
    data: {},
    showTips: false,
  });
  if (res && Array.isArray(res.list)) return res.list;
  if (res && res.data && Array.isArray(res.data.list)) return res.data.list;
  return [];
}



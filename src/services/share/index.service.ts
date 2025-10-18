import { proxyRequest } from '@/utils/request/proxyRequest';

// 首页-会员信息
export const getMemberInfo = async (data: any): Promise<void> => {
  return proxyRequest({
    url: "/agent/v1/home/member_info",
    method: "post",
    data: data,
  });
};

// 首页-会员佣金信息
export const getMemberRebetInfo = async (data: any): Promise<void> => {
  try {
    const result = await proxyRequest({
    url: "/agent/v1/home/member_commission_info",
    method: "post",
    data: data,
  });
    console.log(result, '会员佣金信息返回结果');
    return result;
  } catch (error) {
    console.error(error);
  }
};

// 我的数据-直属数据
export const getMyDirectlyInfo = async (data: any): Promise<void> => {
  console.log('data1====', data);
  
  return proxyRequest({
    url: "/agent/v1/my_data/direct_sub_data",
    method: "post",
    data: data,
  });
};

// 我的数据-全部数据
export const getMyAllInfo = async (data: any): Promise<void> => {
  console.log('data2====', data);
  return proxyRequest({
    url: "/agent/v1/my_data/total_data",
    method: "post",
    data: data,
  });
};

// 我的数据-我的全部收益
export const getMyAllIncome = async (data: any): Promise<void> => {
  console.log('data3====', data);
  return proxyRequest({
    url: "/agent/v1/my_data/total_income",
    method: "post",
    data: data,
  });
};

// 返佣比例-数据列表
export const getMyRebateRatioList = async (data: any): Promise<void> => {
  return proxyRequest({
    url: "/agent/v1/rate/data_list",
    method: "post",
    data: data,
  });
};

// 返佣比例-修改直属会员返佣比例
export const updateMyDirectlyInfo = async (data: any): Promise<void> => {
  return proxyRequest({
    url: "/agent/v1/rate/direct_member_rate_edit",
    method: "post",
    data: data,
  });
};

// 下级数据-列表
export const getMySubordinatesList = async (data: any): Promise<void> => {
  return proxyRequest({
    url: "/agent/v1/direct_sub_data/list",
    method: "post",
    data: data,
  });
};

// 下级数据-查看会员详情
export const getMySubordinatesMemberInfo = async (data: any): Promise<void> => {
  return proxyRequest({
    url: "/agent/v1/direct_sub_data/member_details",
    method: "post",
    data: data,
  });
};

// 下级数据-查看某直属会员的下级成员信息
export const getMySubordinateDirectlyInfo = async (
  data: any
): Promise<void> => {
  return proxyRequest({
    url: "/agent/v1/direct_sub_data/member_next_details",
    method: "post",
    data: data,
  });
};

// 下级交易-数据列表
export const getMySubordinatesTradeList = async (data: any): Promise<void> => {
  return proxyRequest({
    url: "/agent/v1/trade/direct_list",
    method: "post",
    data: data,
  });
};

// 我的佣金-佣金信息列表
export const getMyCommissionList = async (data: any): Promise<void> => {
  return proxyRequest({
    url: "/agent/v1/my_commission/info_list",
    method: "post",
    data: data,
  });
};

// 直属开户-注册直属会员
export const postOpenAccount = async (data: any): Promise<void> => {
  return proxyRequest({
    url: "/agent/v1/direct_sub/register",
    method: "post",
    data: data,
  });
};

// 下级数据-汇总数据
export const getTotalData = async (data: any): Promise<void> => {
  return proxyRequest({
    url: "/agent/v1/direct_sub_data/total_data",
    method: "post",
    data: data,
  });
};

// 返佣比例-获得该直属会员可设置返佣最高、最低值
export const getMinMaxrate = async (data: any): Promise<void> => {
  return proxyRequest({
    url: "/agent/v1/rate/direct_get_member_rate",
    method: "post",
    data: data,
  });
};


// h5解密token
export const getAesToken = async (data: any): Promise<void> => {
  return proxyRequest({
    url: "/agent/v1/member/get_token",
    method: "post",
    data: data,
  });
};
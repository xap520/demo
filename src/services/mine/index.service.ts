import { request } from '@/utils/request';
import { proxyRequest } from '@/utils/request/proxyRequest';
/* 
修改会员信息
*/
export const changeInfoEdit = async (data: {
  nickname?: string;
  face_url?: string;
}) => {
  try {
    const result = await request({
      url: '/v1/account/info_edit',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '注册接口返回结果');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

/* 
修改会员信息
*/
export const changeUpload = async (data: {
  nickname?: string;
  face_url?: string;
}) => {
  try {
    const result = await request({
      url: '/v1/account/info_edit',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '修改会员信息');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

/* 
设置登录密码
*/
export const handleSetPassword = async (data: {
  // 验证类型 1手机验证码、2邮箱验证码、3登陆密码
  type?: number;
  // 旧密码 type类型为3必填 需要加密为md5传输
  old_pwd?: string;
  // 新密码 type类型为3必填 需要加密为md5传输
  new_pwd?: string;
  // 确认密码 type类型为1、2、3必填 需要加密为md5传输
  confirm_password?: string;
  verify_code?: string;
}) => {
  try {
    const result = await request({
      url: '/v1/safe/set/login_pwd',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '注册接口返回结果');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

/* 
设置邮箱
*/
export const handleSetEmail = async (data: {
  // 邮箱
  email?: string;
  // 验证码
  verify_code?: string;
}) => {
  try {
    const result = await request({
      url: '/v1/safe/set/email',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '注册接口返回结果');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

/* 
设置手机号
*/
export const handleSetPhone = async (data: {
  // 区号
  area?: string;
  // 邮箱
  email?: string;
  // 验证码
  verify_code?: string;
}) => {
  try {
    const result = await request({
      url: '/v1/safe/set/phone_number',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '设置手机号');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

/* 
上传图片
*/
export const handlUploadImg = async (formData: any) => {
  try {
    const result = await request({
      url: '/aes/upload',
      method: 'post',
      data: formData,
      needAllResponse: true
    });
    console.log(result, '上传图片');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

/* 
提交反馈意见
*/
export const handlFeedback = async (data: {
  type: number,
  description: string,
  images?: any
}) => {
  try {
    const result = await request({
      url: '/v1/my/feedback/add',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '提交反馈意见');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

/* 
反馈类型
*/
export const handlFeedbackType = async () => {
  try {
    const result = await request({
      url: '/v1/my/feedback/type_list',
      method: 'post',
      needAllResponse: true
    });
    console.log(result, '上传图片');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

/* 
查询对朋友展示电话号码
*/
export const handlPrivacye = async () => {
  try {
    const result = await request({
      url: '/v1/my/privacy/get',
      method: 'post',
      needAllResponse: true
    });
    console.log(result, '查询对朋友展示电话号码');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

/* 
编辑对朋友展示电话号码
*/
export const handlPrivacyeEdit = async (data: any) => {
  try {
    const result = await request({
      url: '/v1/my/privacy/edit',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '编辑对朋友展示电话号码');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

// 短信验证码 非注册场景 /v1/private/sms
export const getPrivateSms = async (data: any) => {
  try {
    const result = await request({
      url: '/v1/private/sms',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '编辑对朋友展示电话号码');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
}

// 邮箱验证码 非注册场景 /v1/private/sms
export const getPrivateEmail = async (data: any) => {
  try {
    const result = await request({
      url: '/v1/private/email',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '编辑对朋友展示电话号码');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
}

// 邮箱验证码 非注册场景 /v1/private/sms
export const setLoginPwd = async (data: any) => {
  try {
    const result = await request({
      url: '/v1/safe/set/login_pwd',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '编辑对朋友展示电话号码');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
}

// 安全设置手机号校验
export const safeCheckPhoneNum = async (data: any) => {
  try {
    const result = await request({
      url: '/v1/safe/check/phone_number',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '编辑对朋友展示电话号码');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
}

// 安全设置手机号
export const safeSetPhoneNum = async (data: any) => {
  try {
    const result = await request({
      url: '/v1/safe/set/phone_number',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '编辑对朋友展示电话号码');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
}

// 安全设置手机号校验
export const safeCheckEmail = async (data: any) => {
  try {
    const result = await request({
      url: '/v1/safe/check/email',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '编辑对朋友展示电话号码');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
}

// 安全设置手机号
export const safeSetEmial = async (data: any) => {
  try {
    const result = await request({
      url: '/v1/safe/set/email',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '编辑对朋友展示电话号码');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
}

/**
 * 获取赛程
 * @param data 
 * @returns 
 */
export const getSportMatchSchedulesService = async (data: any) => {
  try {
    const result = await request({
      url: '/v2/sport/match/day',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '获取赛程');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
}

// 获取服务器时间
export const getFixTime = async () => {
  try {
    const result = await request({
      url: '/aes/time',
      method: 'post',
      needAllResponse: true
    });
    console.log(result, '获取服务器时间');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
}


// 代理获取服务器时间
export const getProxyFixTime = async () => {
  try {
    console.log('掉接口了');
    
    const result = await proxyRequest({
      url: '/aes_agent/time',
      method: 'post',
      needAllResponse: true
    });
    console.log(result, '获取服务器时间');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
}

/* 
群聊助手菜单权限判断
status: 1有权限 2无权限
*/
export const getGroupMsgPermission = async () => {
  try {
    const result = await request({
      url: '/v1/group/msg/permission',
      method: 'post',
      needAllResponse: true
    });
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
}
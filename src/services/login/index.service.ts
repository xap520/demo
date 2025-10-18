import { request } from '@/utils/request';
/* 
处理登录
*/
export const handleLoginService = async (data: {
  loginName: string;
  password: string;
  captchaOutput: string;
  lotNumber: string | number;
  passToken: string;
  genTime: string;
}) => {
  try {
    const result = await request({
      url: '/api/v1/website/login',
      method: 'post',
      data,
      needAllResponse: true
    });
    console.log(result, '登录接口返回结果');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

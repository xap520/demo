import { request } from '@/utils/request';
/* 
注册
*/
export const handleRegisterService = async (data: {
  loginName: string;
  password: string;
  captchaOutput: string;
  lotNumber: string | number;
  passToken: string;
  genTime: string;
}) => {
  try {
    const result = await request({
      url: '/api/v1/website/register',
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

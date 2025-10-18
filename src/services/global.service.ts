import { request } from '@/utils/request';
/* 
获取站点设置信息
*/
export const getWebSiteSettingService = async () => {
  try {
    const result = await request({
      url: '/api/v1/website/setting',
      method: 'post'
    });
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

/* 
获取用户信息
*/
export const getUserInfoService = async () => {
  try {
    const result = await request({
      url: '/api/v1/member/info',
      method: 'post'
    });
    console.log(result, '用户信息');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

/* 
获取游戏列表
*/
export const getGameListService = async () => {
  try {
    const result = await request({
      url: '/api/v1/website/game/list',
      method: 'post'
    });
    console.log(result, '游戏列表');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

/* 
获取ob体育赛事列表
*/
export const getObMenusService = async (data: any) => {
  try {
    const result = await request({
      url: '/api/v1/website/login',
      method: 'post',
      data
    });
    console.log(result, 'ob赛种菜单');
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }
};

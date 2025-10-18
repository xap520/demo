// redis数据存储可以使用msgpack5，比json更轻量

/* 
生成redis数据key,key由三个字段组合而成,站点:环境:keyName，即platform:apienv:keyName

如果是用户专有的数据，则keyName为userId
*/

import { REDIS_URL } from '@/constants/common';
import { request } from './request';

const generateKey = (key: string) => {
  return `${process.env.NEXT_PUBLIC_PLATFORM}:${process.env.NEXT_PUBLIC_APIENV}:${key}`;
};
console.log(generateKey, 'generateKeygenerateKeygenerateKey');

/* 
从redis获取数据，
*/
export const handleRedisData = async (params: { key: string; value?: any }) => {
  try {
    // const {key,value} = params
    const result = await request({
      method: 'post',
      url: REDIS_URL,
      data: params
    });
    console.log(result);
    return result;
  } catch (error) {
    console.error(error);
    return null;
  }

  // try {
  //   fetch('/redis/front/data', {
  //     key: generateKey('betRecord')
  //   })

  // } catch (error) {
  //   console.error(error)
  // }
};
/* 
更新redis数据
*/
// export const setRedisData = (key: string, value: any) => {

// }

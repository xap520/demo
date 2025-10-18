import { isBase64, isClient, unzip_data } from '@/utils';
import {
  SelfReloginCode,
  SelfTargetCode
} from './const';
import { isInFlutter, sendToFlutter } from '../global';
import * as actionsTypes from '@/constants/common/eventAction';
import globalStore from '@/stores/global.store';
import { runInAction } from 'mobx';

/* 
自有api响应处理，自有api整个响应都经过编码
*/
const transformSelfRes = (
  successData: any,
  needAllResponse: boolean,
  showTips: boolean,
) => {
  let _data = successData;
  if (isBase64(_data)) {
    _data = unzip_data(successData);
  }
  console.log(_data, 'zzzzzzzzzzzzzz');
  
  if (SelfReloginCode.includes(_data.code)) {
    if (isClient()) {
      console.warn('[TransformResponse] 检测到token过期，code:', _data.code);
      globalStore.handleTokenExpired();
    }
    return null;
  }

  if (showTips && !SelfTargetCode.includes(_data.code) && isClient()) {
    // handleShowTips(_data.msg)

    if (globalStore.data.actionMaps.get(actionsTypes.GLOBAL_MESSAGE_TOAST)) {
      return;
    }

    runInAction(() => {
      globalStore.data.actionMaps.set(actionsTypes.GLOBAL_MESSAGE_TOAST, _data.msg);
    });
  }

  if (needAllResponse) {
    // 所有的接口响应都返回
    return _data;
  }
  if (SelfTargetCode.includes(_data.code)) {
    // 目标格式响应
    return _data.data;
  } else {
    if (SelfReloginCode.includes(_data.code)) {
      if (isClient()) {
        // 重新登陆
        if (isInFlutter()) {
          // 如果app那边token过期了，返回app登录
          sendToFlutter('login');
        } else {
          // 发射返回登录action

          if (globalStore.data.actionMaps.get(actionsTypes.GO_TO_LOGIN)) {
            return;
          }

          runInAction(() => {
            globalStore.data.actionMaps.set(actionsTypes.GO_TO_LOGIN, _data.msg);
          });
        }
      }

      return null;
    }

    return null;
  }
};

export const trnasformRes = (params: {
  showTips: boolean;
  needAllResponse: boolean;
  successData: any;
  isSelfApi: boolean;
  isObSport: boolean;
  isFbSport: boolean;
  isUploadImage: boolean;
  // url: string;
}) => {
  const {
    successData,
    isSelfApi = false,
    showTips = false,
    isUploadImage = false,
    needAllResponse = false,
    // url
  } = params;

  if (isSelfApi || isUploadImage) {
    return transformSelfRes(successData, needAllResponse, showTips);
  }
};

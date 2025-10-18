import {
  isFbSport,
  isObSport,
  isClient,
  isSelfApi,
  zip_data,
  isRedis,
  isUploadImage,
} from "@/utils";
import {
  LOGIN_OB_INFO,
  LOGIN_FB_INFO,
  LOGIN_SITE_INFO,
  CHAT_TOKEN,
} from "@/constants/common/cacheKey";
// import localforage from 'localforage';
import { handleRedisData } from "@/utils/redis";

import { version, visitSource, visitType } from "./const";
import { readUUID } from "../uuid";
import Cookies from "js-cookie";
import { trnasformRes } from "./transformResponse";
import { getUrlWithParams } from "./fRequest";
import { getFixTime } from "@/services/mine/index.service";
import { pathEncryptToStrVueWithPad } from "@/utils";
import { getOrGenerateDeviceHeaderInfo } from "../deviceHeader";

let getFixTimeCache: Promise<{ data: { time: number } }> | null = null;
const isPrd = process.env.NEXT_PUBLIC_APIENV === "prod";
const PATH_KEY = isPrd ? "BAwZnXkMrOjgEL63RYHF2TvCPq0sdyu5" : "examplekey123495";
const BODY_KEY = isPrd ? "xXtGh0c7AmPZvdFY39fsrKoBEq2NjWML" : "examplekey123496";
// const protectedPaths = [
//   '/conversations', // 聊天页面
//   '/contacts',      // 通讯录页面
//   '/mine',         // 我的页面
//   '/live-chat',    // 聊天详情页面
//   '/plan',         // 方案页面
//   '/expert/list',  // 专家页面
// ];
/* 
获取接口请求域名
*/
const getDomain = async (url: string) => {
  const _isObSport = isObSport(url);
  const _isFbSport = isFbSport(url);
  const _isRedis = isRedis(url);
  const isSport = _isObSport || _isFbSport;
  if (isSport) {
    // 三方接口
    if (isClient()) {
      // 客户端请求，从indexdb获取

      if (_isObSport) {
        const _obData = localStorage.getItem(LOGIN_OB_INFO);
        if (_obData) {
          return JSON.parse(_obData).apiDomain;
        }

        return "";
      }
      if (_isFbSport) {
        const _fbData = localStorage.getItem(LOGIN_FB_INFO);

        if (_fbData) {
          return JSON.parse(_fbData).apiList[0];
        }

        return "";
      }
      throw Error("暂不支持该三方接口");
    } else {
      // 非客户端请求，从redis取三方api域名
      if (_isObSport) {
        return await handleRedisData({
          key: LOGIN_OB_INFO,
        });
      }
      if (_isFbSport) {
        return await handleRedisData({
          key: LOGIN_FB_INFO,
        });
      }
    }
  } else {
    // 本站自己的接口或者请求redis数据
    if (isClient()) {
      // 客户端请求，不经node服务，走nginx转发
      return "";
    } else {
      if (_isRedis) {
        return process.env.NEXT_PUBLIC_NODE_SERVICE; // node服务，前端连接redis
      }
      return process.env.NEXT_PUBLIC_BASIC_API; //
    }
  }
};

/*
请求头处理
*/
const getAddtionHeaders = async (url: string) => {
  const _isObSport = isObSport(url);
  const _isFbSport = isFbSport(url);
  const isSport = _isObSport || _isFbSport;

  if (isSport) {
    // 三方接口
    if (isClient()) {
      // 从localforage取
      if (_isObSport) {
        const _LOGIN_OB_INFO = localStorage.getItem(LOGIN_OB_INFO) as any;
        if (_LOGIN_OB_INFO) {
          return {
            requestId: JSON.parse(_LOGIN_OB_INFO).token, // 用户登录ob场馆token
            lang: "zh", // 此处语言需要做映射
          };
        }

        // return {
        //   requestId: _LOGIN_OB_INFO.token // 用户登录ob场馆token
        // };
      }
      if (_isFbSport) {
        const _LOGIN_FB_INFO = localStorage.getItem(LOGIN_FB_INFO) as any;

        if (_LOGIN_FB_INFO) {
          return {
            Authorization: JSON.parse(_LOGIN_FB_INFO).token, // 用户登录fb场馆token
          };
        }
        // return {
        //   Authorization: _LOGIN_FB_INFO.token // 用户登录fb场馆token
        // };
        const token = localStorage.getItem(CHAT_TOKEN);
        return { token };
      }
    } else {
      // 非客户端请求,三方数据从常驻登录态获取
      return {}; // 暂时返回空对象
    }
  } else {
    // 非三方接口，

    if (isClient()) {
      // 客户端请求，从indexdb获取需要的请求头
      const loginSiteInfo = localStorage.getItem(LOGIN_SITE_INFO);
      const Authorization = loginSiteInfo
        ? `Bearer ${JSON.parse(loginSiteInfo).token}`
        : undefined;
      
      // 获取设备信息 header
      let deviceHeaders = {};
      try {
        deviceHeaders = getOrGenerateDeviceHeaderInfo();
        console.log('🔧 设备 Header 信息:', deviceHeaders);
      } catch (error) {
        console.warn('Failed to get device headers:', error);
      }
      
      const finalHeaders = {
        Authorization,
        token: localStorage.getItem(CHAT_TOKEN), // 添加 chat_token
        version, // 版本号
        visitType: "h5",
        visitSource: "h5",
        language: (Cookies.get("NEXT_LOCALE") || "CN").toUpperCase(), // 语言暂时写死
        ...deviceHeaders, // 添加设备信息 header
      };
      return finalHeaders;
    } else {
      // 非用户独有数据，从redis获取常驻登录态账号获取
    }
    return {};
  }
};

const abortControllersMap = new Map();

/* 
取消之前的请求
*/
const cancelRequest = (url: string) => {
  const controller = abortControllersMap.get(url);
  if (controller) {
    controller.abort();
    abortControllersMap.delete(url);
  }
};

export const request = async (options: {
  url: string;
  method?: string;
  data?: object;
  headers?: any;
  needAllResponse?: boolean; // 该参数指返回所有的数据，包括不是需要的状态码
  showTips?: boolean; // 提示语
  additionOptions?: any;
}) => {
  const {
    url,
    method = "get",
    data,
    headers = {
      "Content-Type": "application/json",
    },
    needAllResponse = false,
    showTips = false, // 非需要的状态码时，是否显示提示语
    additionOptions = {},
  } = options;
  try {
    const _isObSport = isObSport(url);
    const _isFbSport = isFbSport(url);
    const _isSelfApi = isSelfApi(url);
    const _isUploadImage = isUploadImage(url);
    // const _isRedis = isRedis(url);
    const _domain = await getDomain(url);
    let _url = `${_domain}${url}`;
    const _headers = await getAddtionHeaders(url);
    const controller = new AbortController();
    const signal = controller.signal;
    const _params = {
      url: _url,
      method: method.toLocaleUpperCase(),

      headers: {
        ...headers,
        ..._headers,
        token: localStorage.getItem(CHAT_TOKEN),
      },
      ...additionOptions,
      signal,
    } as any;

    if (_params.method === "GET") {
      if (data) {
        _url = getUrlWithParams(_url, data);
      }
    } else {
      if (_isSelfApi) {
        if (data instanceof FormData) {
          // 表单form数据

          data.append("version", version);
          data.append("visitSource", visitSource);
          data.append("visitType", visitType);

          _params.headers["Content-Type"] = "multipart/form-data";
          _params.headers["token"] = localStorage[CHAT_TOKEN];

          _params.body = data;
        } else {
          _params.body = zip_data({
            visitType,
            visitSource,
            language: (Cookies.get("NEXT_LOCALE") || "CN").toUpperCase(),
            uuid: readUUID(),
            version, // 版本号
            ...data,
          });
        }
      } else if (_isObSport) {
        _params.body = JSON.stringify({
          ...data,
          // languageType: 'CMN'
        });
      } else if (_isFbSport) {
        _params.body = JSON.stringify({
          ...data,
          // languageType: 'CMN'
        });
      } else if (_isUploadImage) {
        _params.body = data;
        _params.headers = {
          ..._params.headers, // 保留设备 header
          token: localStorage[CHAT_TOKEN],
        };
      }
      if (process.env.NODE_ENV === "development") {
        console.log(
          "🔒",
          url,
          { 请求参数: data, 响应数据: _params.body },
          _params
        );
      }
    }

    // if (isSelfApi(url)) {

    cancelRequest(url);
    abortControllersMap.set(url, controller);
    // }
    if (
      !url.includes("/aes/time")
      // process.env.NEXT_PUBLIC_APIENV !== "dev"
    ) {
      const data = await processRequest(url || "");
      console.log("校验data数据=========>", process.env.NEXT_PUBLIC_APIENV);

      // 判断接口是否要加密
      if (data.useAse) {
        const encryptedPath = await pathEncryptToStrVueWithPad(
          JSON.stringify(data.ePath),
          PATH_KEY
        );
        const dataStr = _params.body;
        _url = `/aes/${encryptedPath}`;
        _params.body = await pathEncryptToStrVueWithPad(dataStr, BODY_KEY);
        
        // aes加密请求添加设备header
        try {
          const deviceHeaders = getOrGenerateDeviceHeaderInfo();
          _params.headers = {
            ..._params.headers,
            ...deviceHeaders
          };
        } catch (error) {
          console.warn('AES加密请求添加设备header失败:', error);
        }
      }
    }
    const result: Response = await fetch(_url, _params);
    // http请求成功
    if (result.ok) {
      const res = await result.json();

      const targetData = trnasformRes({
        // url,
        showTips,
        needAllResponse,
        successData: res,
        isSelfApi: _isSelfApi,
        isObSport: _isObSport,
        isFbSport: _isFbSport,
        isUploadImage: _isUploadImage,
      });
      console.log(res, "***********", _params, targetData, url);
      // TODO 暂时处理，后期优化
      if ([401,402,403].includes(res?.code)) {
        // 接口过期处理 - 清除所有登录信息并跳转登录页
        console.log('检测到token过期，清除登录信息并跳转登录页');
        
        // 清除所有登录相关数据
        localStorage.removeItem(CHAT_TOKEN);
        localStorage.removeItem('LOGIN_SITE_INFO');
        localStorage.removeItem('LOGIN_MEMBER_INFO');
        localStorage.removeItem('LOGIN_TOKEN');
        
        // 触发IM登出
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('imLogout'));
        }
        
        // 跳转到登录页
        if (typeof window !== 'undefined') {
          window.location.href = '/logins';
        }
      }
      return targetData || res;
    } else {
      return null;
    }
  } catch {
    return null;
  }
};
// 返回服务器时间差及完整请求地址
async function processRequest(
  path: string
): Promise<{ ePath: Record<string, any>; useAse: boolean }> {
  // 如果缓存不存在，调用 getFixTime() 并缓存
  if (!getFixTimeCache) {
    getFixTimeCache = getFixTime();

    // 1秒后清除缓存
    setTimeout(() => {
      getFixTimeCache = null;
    }, 1000);
  }

  // 等待 getFixTime() 的结果
  const timestamp = await getFixTimeCache.then((res) => {
    return res?.data?.time;
  });
  const ePath = {
    url:
      (isPrd
        ? "https://ni9xx.com"
        : "https://front-dev-ucoin-h5.test100.me") + path,
    timestamp: timestamp,
  };

  let useAse = true;
  if (
    path.includes("/aes/time") ||
    path.includes("/website/setting") ||
    path.includes("/aes/webclip/customer/download") ||
    path.includes("/aes/upload")
  ) {
    useAse = false;
  }

  return { ePath, useAse };
}

/**
 * 将时间戳或日期对象转换为东八区时间字符串
 * @param {number|string|Date} time 时间戳或日期对象
 * @param {string} pattern 格式模板，默认为'{y}-{m}-{d} {h}:{i}:{s}'
 * @returns {string|null} 格式化后的时间字符串
 */
export function parseTime(time: any, pattern: string) {
  if (arguments.length === 0 || !time) {
    return null;
  }

  const format = pattern || "{y}-{m}-{d} {h}:{i}:{s}";
  let date;

  if (typeof time === "object") {
    date = time;
  } else {
    if (typeof time === "string" && /^[0-9]+$/.test(time)) {
      time = parseInt(time);
    } else if (typeof time === "string") {
      time = time
        .replace(new RegExp(/-/gm), "/")
        .replace("T", " ")
        .replace(new RegExp(/\.[\d]{3}/gm), "");
    }
    if (typeof time === "number" && time.toString().length === 10) {
      time = time * 1000;
    }
    date = new Date(time);
  }

  // 转换为东八区时间（北京时间）
  const offset = 8; // 东八区偏移量
  const utc = date.getTime() + date.getTimezoneOffset() * 60000; // 转换为UTC时间
  const beijingTime = new Date(utc + 3600000 * offset);

  const formatObj = {
    y: beijingTime.getFullYear(),
    m: beijingTime.getMonth() + 1,
    d: beijingTime.getDate(),
    h: beijingTime.getHours(),
    i: beijingTime.getMinutes(),
    s: beijingTime.getSeconds(),
    a: beijingTime.getDay(),
  } as any;

  const time_str = format.replace(/{(y|m|d|h|i|s|a)+}/g, (result, key) => {
    let value = formatObj[key];
    // 注意: getDay() 返回 0 表示星期日
    if (key === "a") {
      return ["日", "一", "二", "三", "四", "五", "六"][value];
    }
    if (result.length > 0 && value < 10) {
      value = "0" + value;
    }
    return value || 0;
  });

  return time_str;
}
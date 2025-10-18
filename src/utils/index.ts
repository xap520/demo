import * as commmonRegex from "@/constants/common/regex";
import pako from "pako";
import { Base64, isValid } from "js-base64";
import forge from "node-forge";

/* 
是否是客户端
*/
export const isClient = () => {
  return typeof window !== "undefined";
};

/* 
是否是站点自有api
*/
export const isSelfApi = (url: string) => {
  const _reg = /^\/(?:api|redis\/front)(?:\/.*)?$/;

  return _reg.test(url);
};

/* 
是否是ob体育
*/
export const isObSport = (url: string) => {
  return commmonRegex.OBSPORT_URL_REGEX.test(url);
};

/* 
是否是fb体育
*/
export const isFbSport = (url: string) => {
  return commmonRegex.FBSPORT_URL_REGEX.test(url);
};

/* 
是否从redis获取数据
*/
export const isRedis = (url: string) => {
  return commmonRegex.REDIS_URL_REGEX.test(url);
};

/* 
检测数据是否是base64
*/
export const isBase64 = (str: string) => {
  // if (str === '' || str.trim() === '') {
  //   return false;
  // }
  try {
    return isValid(str);
  } catch (err) {
    console.log(err);
    return false;
  }
};
export const to_Uint8Array = (b64Data: string) => {
  let ret = null;
  // Decode base64 (convert ascii to binary)
  const strData = Base64.atob(b64Data);
  if (strData) {
    // Convert binary string to character-number array
    const charData = strData.split("").map(function (x) {
      return x.charCodeAt(0);
    });
    if (charData) {
      // Turn number array into byte-array
      const binData = new Uint8Array(charData);
      ret = binData;
    }
  }
  return ret;
};
export const unzip_data = (data: any) => {
  let res = null as any;
  try {
    if (data) {
      const binData = to_Uint8Array(data);

      if (binData) {
        const flateData = pako.inflate(binData);
        if (flateData) {
          const decodeData = new TextDecoder().decode(flateData);
          if (decodeData) {
            res = JSON.parse(decodeURIComponent(decodeData));
          }
        }
      }
    }
    return res;
  } catch (error) {
    console.error(error, "unzip_data error!");

    return null;
  }
};
export const from_Uint8Array = (uint8Data: any) => {
  // Convert byte-array to number array
  const numData = Array.from(uint8Data) as any;
  // Convert number array to binary string
  const binData = String.fromCharCode.apply(null, numData);
  // Encode binary string to base64
  return Base64.btoa(binData);
};

export const zip_data = (data: any) => {
  let res = null;
  try {
    if (data) {
      // Convert JSON object to string
      const strData = JSON.stringify(data);
      if (strData) {
        // Convert string to Uint8Array
        const uint8Data = new TextEncoder().encode(strData);
        if (uint8Data) {
          // Compress data using pako
          const compressedData = pako.gzip(uint8Data);
          if (compressedData) {
            // Convert compressed data to base64
            res = from_Uint8Array(compressedData);
          }
        }
      }
    }
  } catch (error) {
    console.error(error, "zip_data error!");
  }
  return res;
};

/* 
多个类名
*/
export const classNames = (...className: any[]) => {
  return className.filter((item) => !!item).join(" ");
};

// 是否上传图片api // TODO 图片上传暂时修改
export const isUploadImage = (url: string) => {
  const _reg = /^\/(?:aes)(?:\/.*)?$/;
  return _reg.test(url);
};

/** 把 Uint8Array 转成 标准 Base64 （保留 + / =） */
function base64UrlEncodeWithPad(bytes: Uint8Array): string {
  // 1. 标准 Base64
  const b64 = btoa(String.fromCharCode(...bytes));
  // 2. URL 安全替换，但不去掉 '='
  return b64.replace(/\+/g, "-").replace(/\//g, "_");
}

/**
 * 保留 padding 的 AES-GCM + Base64URL 加密
 */
export async function pathEncryptToStrVueWithPad(
  plaintext: string,
  key: string
): Promise<string> {
  try {
    if (!window.crypto?.subtle?.importKey)
      return pathEncryptToStrVueWithPadBy(plaintext, key);

    if (typeof window === "undefined" || !window.crypto) {
      throw new Error("此函数只能在支持 Web Crypto API 的浏览器环境中运行");
    }

    const keyBytes = new TextEncoder().encode(key);

    if (![16, 24, 32].includes(keyBytes.length)) {
      throw new Error("Key length必须是 16, 24, 或 32 字节");
    }
    // 导入 key
    let cryptoKey;
    try {
      cryptoKey = await window.crypto.subtle.importKey(
        "raw",
        keyBytes,
        { name: "AES-GCM", length: keyBytes.length * 8 },
        false,
        ["encrypt"]
      );
    } catch (importError: any) {
      console.error("===step1 密钥导入失败===", importError);
      throw new Error(`密钥导入失败: ${importError.message}`);
    }

    // 随机 12 字节 IV
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    // 加密（默认 tagLength:128）
    let cipherBuf;
    try {
      cipherBuf = await window.crypto.subtle.encrypt(
        { name: "AES-GCM", iv, tagLength: 128 },
        cryptoKey,
        new TextEncoder().encode(plaintext)
      );
    } catch (encryptError: any) {
      console.error("===step3 加密失败===", encryptError);
      throw new Error(`加密失败: ${encryptError.message}`);
    }

    // 拼接 IV + 密文+Tag
    const cipherBytes = new Uint8Array(cipherBuf);

    const combined = new Uint8Array(iv.length + cipherBytes.length);
    combined.set(iv, 0);
    combined.set(cipherBytes, iv.length);

    // Base64URL，但保留 '='
    const result = base64UrlEncodeWithPad(combined);

    return result;
  } catch (error: any) {
    console.error("加密函数执行出错:", error);
    console.error("错误堆栈:", error.stack);
    throw error;
  }
}

/**
 * 使用 node-forge 的 AES-GCM 加密
 */
export async function pathEncryptToStrVueWithPadBy(
  plaintext: string,
  key: string
): Promise<string> {
  try {

    const keyBytes = new TextEncoder().encode(key);
    
    if (![16, 24, 32].includes(keyBytes.length)) {
      throw new Error("Key length必须是 16, 24, 或 32 字节");
    }

    // 随机 12 字节 IV
    const iv = forge.random.getBytesSync(12);

    // 创建 cipher
    const cipher = forge.cipher.createCipher('AES-GCM', forge.util.createBuffer(key));
    cipher.start({
      iv: iv,
      tagLength: 128 // 128位认证标签
    });
    
    cipher.update(forge.util.createBuffer(plaintext, 'utf8'));
    cipher.finish();
    
    const encrypted = cipher.output.getBytes();
    const tag = cipher.mode.tag.getBytes();

    // 拼接 IV + 密文 + Tag
    const combined = iv + encrypted + tag;
    
    // 转换为 Uint8Array
    const combinedBytes = new Uint8Array(combined.length);
    for (let i = 0; i < combined.length; i++) {
      combinedBytes[i] = combined.charCodeAt(i);
    }
    
    const result = base64UrlEncodeWithPad(combinedBytes);
    
    return result;
    
  } catch (error: any) {
    console.error("加密函数执行出错:", error);
    throw error;
  }
}

// 复制方法
export const copyToClipboard = async (text: string) => {
  return new Promise<void>((resolve, reject) => {
    // 首先尝试使用现代API
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(text)
        .then(() => resolve())
        .catch((err) => reject(err));
    } else {
      // 回退到传统方法
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();

      try {
        const successful = document.execCommand("copy");
        if (successful) {
          resolve();
        } else {
          reject(new Error("无法执行复制命令"));
        }
      } catch (err) {
        reject(err);
      } finally {
        // 最后清除元素以免内存泄漏
        document.body.removeChild(textarea);
      }
    }
  });
};

/**
 * 根据筛选条件返回日期时间范围
 * @param {string} filter - 筛选条件（今日/昨日/本周/上周/本月/上月）
 * @returns {[string, string]} - 返回格式为[开始时间, 结束时间]的数组
 */
export const getDateRange = (filter: any) => {
  const now = new Date() as any;
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  switch (filter) {
    case 0:
      // 当天00:00:00到23:59:59
      const todayStart = `${now.getFullYear()}-${String(
        now.getMonth() + 1
      ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} 00:00:00`;
      const todayEnd = `${now.getFullYear()}-${String(
        now.getMonth() + 1
      ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} 23:59:59`;
      return [todayStart, todayEnd];

    case 1:
      // 昨天00:00:00到23:59:59
      const yesterday = new Date(now - 24 * 60 * 60 * 1000);
      const yesterdayStart = `${yesterday.getFullYear()}-${String(
        yesterday.getMonth() + 1
      ).padStart(2, "0")}-${String(yesterday.getDate()).padStart(
        2,
        "0"
      )} 00:00:00`;
      const yesterdayEnd = `${yesterday.getFullYear()}-${String(
        yesterday.getMonth() + 1
      ).padStart(2, "0")}-${String(yesterday.getDate()).padStart(
        2,
        "0"
      )} 23:59:59`;
      return [yesterdayStart, yesterdayEnd];

    case 2:
      // 本周一00:00:00到周日23:59:59
      const currentWeekDay = now.getDay();
      const diff = currentWeekDay === 0 ? -6 : currentWeekDay - 1; // 周一为0
      const monday = new Date(now - diff * 24 * 60 * 60 * 1000);
      const sunday = new Date(monday.getTime() + 6 * 24 * 60 * 60 * 1000);

      const mondayStart = `${monday.getFullYear()}-${String(
        monday.getMonth() + 1
      ).padStart(2, "0")}-${String(monday.getDate()).padStart(
        2,
        "0"
      )} 00:00:00`;
      const sundayEnd = `${sunday.getFullYear()}-${String(
        sunday.getMonth() + 1
      ).padStart(2, "0")}-${String(sunday.getDate()).padStart(
        2,
        "0"
      )} 23:59:59`;
      return [mondayStart, sundayEnd];

    case 3:
      // 上周一00:00:00到上周日23:59:59
      const lastWeekDay = (now.getDay() + 6) % 7 || 6; // 处理周日情况
      const lastMonday = new Date(
        now - (lastWeekDay + 7) * 24 * 60 * 60 * 1000
      );
      const lastSunday = new Date(
        lastMonday.getTime() + 6 * 24 * 60 * 60 * 1000
      );

      const lastMondayStart = `${lastMonday.getFullYear()}-${String(
        lastMonday.getMonth() + 1
      ).padStart(2, "0")}-${String(lastMonday.getDate()).padStart(
        2,
        "0"
      )} 00:00:00`;
      const lastSundayEnd = `${lastSunday.getFullYear()}-${String(
        lastSunday.getMonth() + 1
      ).padStart(2, "0")}-${String(lastSunday.getDate()).padStart(
        2,
        "0"
      )} 23:59:59`;
      return [lastMondayStart, lastSundayEnd];

    case 4:
      // 本月1号00:00:00到当前日期23:59:59
      const monthFirstDay = new Date(currentYear, currentMonth, 1);
      const monthFirstDayStart = `${monthFirstDay.getFullYear()}-${String(
        monthFirstDay.getMonth() + 1
      ).padStart(2, "0")}-01 00:00:00`;
      const monthEndEnd = `${now.getFullYear()}-${String(
        now.getMonth() + 1
      ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} 23:59:59`;
      return [monthFirstDayStart, monthEndEnd];

    case 5:
      // 上月1号00:00:00到上月最后一天23:59:59
      const lastMonth = currentMonth === 0 ? currentYear - 1 : currentMonth - 1;
      const lastMonthFirstDay = new Date(currentYear, lastMonth, 1);
      const lastMonthLastDay = new Date(currentYear, lastMonth + 1, 0);

      const lastMonthFirstDayStart = `${lastMonthFirstDay.getFullYear()}-${String(
        lastMonthFirstDay.getMonth() + 1
      ).padStart(2, "0")}-01 00:00:00`;
      const lastMonthLastDayEnd = `${lastMonthLastDay.getFullYear()}-${String(
        lastMonthLastDay.getMonth() + 1
      ).padStart(2, "0")}-${String(lastMonthLastDay.getDate()).padStart(
        2,
        "0"
      )} 23:59:59`;
      return [lastMonthFirstDayStart, lastMonthLastDayEnd];

    default:
      return ["", ""];
  }
};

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

export const detectDevice = () => {
  const userAgent = navigator.userAgent.toLowerCase();

  // 检测iOS设备
  if (/ipad|iphone|ipod/.test(userAgent) && !(window as any).MSStream) {
    return 1; // iOS
  }

  // 检测Android设备
  if (/android/.test(userAgent)) {
    return 2; // Android
  }

  // 检测Mac设备
  if (/macintosh|macintel|macppc|mac68k/.test(userAgent)) {
    return 4; // Mac
  }

  // 检测Windows设备
  if (/win32|win64|windows|wince/.test(userAgent)) {
    return 3; // Windows
  }

  // 默认返回PC (Windows)
  return 3;
};

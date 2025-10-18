import { DeviceInfo } from '../services/logins/types';

/**
 * 设备信息工具类
 * @description 提供设备ID生成、设备信息获取等功能
 */

// 设备平台枚举
export const DEVICE_PLATFORM = {
  WEB: 0,
  IOS: 1,
  ANDROID: 2,
  WINDOWS: 3,
  MAC: 4,
  LINUX: 5
} as const;

// 设备型号信息接口
export interface DeviceModelInfo {
  brand?: string;        // 品牌 (Apple, Samsung, Huawei, etc.)
  model?: string;        // 型号 (iPhone 15 Pro, Galaxy S24, etc.)
  series?: string;       // 系列 (iPhone, Galaxy, Mate, etc.)
  osVersion?: string;    // 系统版本
  screenSize?: string;   // 屏幕尺寸
  isTablet?: boolean;    // 是否为平板
}

/**
 * 生成唯一设备ID
 * @returns string 设备ID
 */
export function generateDeviceId(): string {
  // SSR 安全：无 window/localStorage/navigator 时返回稳定占位ID
  const isBrowser = typeof window !== 'undefined' && typeof navigator !== 'undefined';
  if (!isBrowser) {
    return 'web_ssr_placeholder';
  }

  // 优先从localStorage获取已保存的设备ID
  try {
    const savedDeviceId = window.localStorage.getItem('device_id');
    if (savedDeviceId) {
      return savedDeviceId;
    }
  } catch {}

  // 生成新的设备ID
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 15);
  const userAgentTail = navigator.userAgent?.slice(-8) || 'ua';
  const deviceId = `web_${timestamp}_${randomStr}_${userAgentTail}`;
  
  // 保存到localStorage（可能被禁用，需 try/catch）
  try {
    window.localStorage.setItem('device_id', deviceId);
  } catch {}
  
  return deviceId;
}

/**
 * 获取设备平台类型
 * @returns number 平台类型
 */
export function getDevicePlatform(): number {
  if (typeof navigator === 'undefined') {
    return DEVICE_PLATFORM.WEB;
  }
  const userAgent = navigator.userAgent.toLowerCase();
  
  if (/iphone|ipad|ipod/.test(userAgent)) {
    return DEVICE_PLATFORM.IOS;
  } else if (/android/.test(userAgent)) {
    return DEVICE_PLATFORM.ANDROID;
  } else if (/windows/.test(userAgent)) {
    return DEVICE_PLATFORM.WINDOWS;
  } else if (/macintosh|mac os x/.test(userAgent)) {
    return DEVICE_PLATFORM.MAC;
  } else if (/linux/.test(userAgent)) {
    return DEVICE_PLATFORM.LINUX;
  }
  
  return DEVICE_PLATFORM.WEB;
}

/**
 * 获取完整设备信息
 * @returns DeviceInfo 设备信息对象
 */
export function getDeviceInfo(): DeviceInfo {
  const isBrowser = typeof window !== 'undefined' && typeof navigator !== 'undefined';
  const base: DeviceInfo = {
    device_id: generateDeviceId(),
    platform: getDevicePlatform(),
    user_agent: isBrowser ? navigator.userAgent : ''
  };

  if (!isBrowser) {
    return base;
  }

  const modelInfo = getDeviceModelInfo();
  return {
    ...base,
    model: modelInfo.model,
    brand: modelInfo.brand,
    os_version: modelInfo.osVersion,
    screen_size: modelInfo.screenSize,
    is_tablet: modelInfo.isTablet
  };
}

/**
 * 检查是否为移动设备
 * @returns boolean
 */
export function isMobileDevice(): boolean {
  const platform = getDevicePlatform();
  return platform === DEVICE_PLATFORM.IOS || platform === DEVICE_PLATFORM.ANDROID;
}

/**
 * 检查是否为iOS设备
 * @returns boolean
 */
export function isIOSDevice(): boolean {
  return getDevicePlatform() === DEVICE_PLATFORM.IOS;
}

/**
 * 检查是否为Android设备
 * @returns boolean
 */
export function isAndroidDevice(): boolean {
  return getDevicePlatform() === DEVICE_PLATFORM.ANDROID;
}

/**
 * 获取设备型号信息
 * @returns DeviceModelInfo 设备型号信息
 */
export function getDeviceModelInfo(): DeviceModelInfo {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') {
    return {};
  }
  const userAgent = navigator.userAgent;
  const info: DeviceModelInfo = {};

  // iOS 设备检测
  if (isIOSDevice()) {
    info.brand = 'Apple';
    info.series = 'iPhone';
    info.isTablet = /iPad/.test(userAgent);
    
    // 检测 iPhone 型号
    if (!info.isTablet) {
      // iPhone 型号检测
      if (/iPhone/.test(userAgent)) {
        // 通过屏幕尺寸和 User Agent 推断型号
        const screenWidth = window.screen.width;
        const screenHeight = window.screen.height;
        
        // 根据屏幕尺寸推断 iPhone 型号
        if (screenWidth === 375 && screenHeight === 812) {
          info.model = 'iPhone X/XS/11 Pro';
        } else if (screenWidth === 414 && screenHeight === 896) {
          info.model = 'iPhone XR/11';
        } else if (screenWidth === 414 && screenHeight === 736) {
          info.model = 'iPhone 6/7/8 Plus';
        } else if (screenWidth === 375 && screenHeight === 667) {
          info.model = 'iPhone 6/7/8';
        } else if (screenWidth === 390 && screenHeight === 844) {
          info.model = 'iPhone 12/13 mini';
        } else if (screenWidth === 428 && screenHeight === 926) {
          info.model = 'iPhone 12/13/14 Pro Max';
        } else if (screenWidth === 393 && screenHeight === 852) {
          info.model = 'iPhone 14/15';
        } else if (screenWidth === 430 && screenHeight === 932) {
          info.model = 'iPhone 15 Pro Max';
        } else {
          info.model = 'iPhone (Unknown Model)';
        }
      }
    } else {
      info.series = 'iPad';
      info.model = 'iPad';
    }
    
    // 提取 iOS 版本
    const iosMatch = userAgent.match(/OS (\d+)_(\d+)_?(\d+)?/);
    if (iosMatch) {
      info.osVersion = `iOS ${iosMatch[1]}.${iosMatch[2]}${iosMatch[3] ? '.' + iosMatch[3] : ''}`;
    }
  }
  
  // Android 设备检测
  else if (isAndroidDevice()) {
    // 检测品牌
    if (/Samsung/i.test(userAgent)) {
      info.brand = 'Samsung';
      info.series = 'Galaxy';
    } else if (/Huawei|Honor/i.test(userAgent)) {
      info.brand = 'Huawei';
      info.series = /Honor/i.test(userAgent) ? 'Honor' : 'Mate/P';
    } else if (/Xiaomi|Redmi|POCO/i.test(userAgent)) {
      info.brand = 'Xiaomi';
      info.series = /Redmi/i.test(userAgent) ? 'Redmi' : /POCO/i.test(userAgent) ? 'POCO' : 'Mi';
    } else if (/OPPO/i.test(userAgent)) {
      info.brand = 'OPPO';
      info.series = 'Find/Reno';
    } else if (/vivo/i.test(userAgent)) {
      info.brand = 'vivo';
      info.series = 'X/S';
    } else if (/OnePlus/i.test(userAgent)) {
      info.brand = 'OnePlus';
      info.series = 'OnePlus';
    } else if (/Google/i.test(userAgent)) {
      info.brand = 'Google';
      info.series = 'Pixel';
    } else {
      info.brand = 'Android';
    }
    
    // 检测是否为平板
    info.isTablet = /Android.*Tablet|SM-T|SM-P|GT-P|SCH-I800|SCH-I925|GT-N|GT-P/i.test(userAgent);
    
    // 尝试提取具体型号
    const modelMatch = userAgent.match(/; ([^;)]+)\)/);
    if (modelMatch) {
      info.model = modelMatch[1].trim();
    }
    
    // 提取 Android 版本
    const androidMatch = userAgent.match(/Android (\d+(?:\.\d+)?)/);
    if (androidMatch) {
      info.osVersion = `Android ${androidMatch[1]}`;
    }
  }
  
  // 桌面设备检测
  else {
    if (/Macintosh|Mac OS X/.test(userAgent)) {
      info.brand = 'Apple';
      info.series = 'Mac';
      info.model = 'Mac';
      
      // 检测 Mac 型号
      if (/MacBook Air/.test(userAgent)) {
        info.model = 'MacBook Air';
      } else if (/MacBook Pro/.test(userAgent)) {
        info.model = 'MacBook Pro';
      } else if (/iMac/.test(userAgent)) {
        info.model = 'iMac';
      } else if (/Mac Pro/.test(userAgent)) {
        info.model = 'Mac Pro';
      } else if (/Mac mini/.test(userAgent)) {
        info.model = 'Mac mini';
      }
      
      // 提取 macOS 版本
      const macMatch = userAgent.match(/Mac OS X (\d+[._]\d+)/);
      if (macMatch) {
        info.osVersion = `macOS ${macMatch[1].replace('_', '.')}`;
      }
    } else if (/Windows/.test(userAgent)) {
      info.brand = 'Microsoft';
      info.series = 'Windows';
      info.model = 'PC';
      
      // 检测 Windows 版本
      if (/Windows NT 10.0/.test(userAgent)) {
        info.osVersion = 'Windows 10/11';
      } else if (/Windows NT 6.3/.test(userAgent)) {
        info.osVersion = 'Windows 8.1';
      } else if (/Windows NT 6.2/.test(userAgent)) {
        info.osVersion = 'Windows 8';
      } else if (/Windows NT 6.1/.test(userAgent)) {
        info.osVersion = 'Windows 7';
      }
    }
  }
  
  // 获取屏幕尺寸信息
  if (window.screen) {
    const width = window.screen.width;
    const height = window.screen.height;
    info.screenSize = `${width}x${height}`;
  }
  
  return info;
}

/**
 * 获取简化的设备型号字符串
 * @returns string 设备型号描述
 */
export function getDeviceModelString(): string {
  const modelInfo = getDeviceModelInfo();
  const parts: string[] = [];
  
  if (modelInfo.brand) parts.push(modelInfo.brand);
  if (modelInfo.model) parts.push(modelInfo.model);
  if (modelInfo.osVersion) parts.push(`(${modelInfo.osVersion})`);
  
  return parts.join(' ') || 'Unknown Device';
}

import { getDeviceInfo, getDevicePlatform } from './device';
import { DEVICE_HEADER_INFO } from '../constants/common/cacheKey';

/**
 * 设备信息 Header 接口
 */
export interface DeviceHeaderInfo {
  'Device-Id': string;
  'Device-Platform': string;
  'Device-Model': string;
  'Device-Os-Version': string;
  'Client-Platform': string;
  'Client-Version': string;
}

/**
 * 获取平台名称
 * @param platform 平台类型数字
 * @returns 平台名称字符串
 */
function getPlatformName(platform: number): string {
  switch (platform) {
    case 1:
      return 'IOS';
    case 2:
      return 'Android';
    case 3:
      return 'Windows';
    case 4:
      return 'Mac';
    case 5:
      return 'Linux';
    default:
      return 'Web';
  }
}

/**
 * 从 URL 获取版本号
 * @returns 版本号字符串
 */
function getVersionFromUrl(): string {
  if (typeof window === 'undefined') {
    return '1.0.0';
  }
  
  try {
    const url = window.location.href;
    console.log('🔍 当前完整URL:', url);
    return url;
  } catch (error) {
    console.warn('获取URL失败:', error);
    return '1.0.0';
  }
}

/**
 * 获取设备信息 Header
 * @returns DeviceHeaderInfo 设备信息 Header 对象
 */
export function getDeviceHeaderInfo(): DeviceHeaderInfo {
  const deviceInfo = getDeviceInfo();
  const platform = getDevicePlatform();
  const version = getVersionFromUrl();
  
  console.log('🔍 getDeviceHeaderInfo 被调用，版本号:', version);
  
  return {
    'Device-Id': deviceInfo.device_id,
    'Device-Platform': getPlatformName(platform),
    'Device-Model': deviceInfo.model || 'Unknown',
    'Device-Os-Version': version,
    'Client-Platform': 'H5',
    'Client-Version': version
  };
}

/**
 * 缓存设备信息 Header
 * @param headerInfo 设备信息 Header 对象
 */
export function cacheDeviceHeaderInfo(headerInfo: DeviceHeaderInfo): void {
  if (typeof window === 'undefined') {
    return;
  }
  
  try {
    localStorage.setItem(DEVICE_HEADER_INFO, JSON.stringify(headerInfo));
  } catch (error) {
    console.warn('Failed to cache device header info:', error);
  }
}

/**
 * 获取缓存的设备信息 Header
 * @returns DeviceHeaderInfo | null 缓存的设备信息 Header 或 null
 */
export function getCachedDeviceHeaderInfo(): DeviceHeaderInfo | null {
  if (typeof window === 'undefined') {
    return null;
  }
  
  try {
    const cached = localStorage.getItem(DEVICE_HEADER_INFO);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.warn('Failed to get cached device header info:', error);
    return null;
  }
}

/**
 * 获取或生成设备信息 Header（优先使用缓存）
 * @returns DeviceHeaderInfo 设备信息 Header 对象
 */
export function getOrGenerateDeviceHeaderInfo(): DeviceHeaderInfo {
  // 先尝试从缓存获取
  const cached = getCachedDeviceHeaderInfo();
  if (cached) {
    return cached;
  }
  
  // 缓存不存在，生成新的设备信息
  const headerInfo = getDeviceHeaderInfo();
  cacheDeviceHeaderInfo(headerInfo);
  return headerInfo;
}

/**
 * 更新设备信息 Header（当设备信息有变化时调用）
 * @returns DeviceHeaderInfo 更新后的设备信息 Header 对象
 */
export function updateDeviceHeaderInfo(): DeviceHeaderInfo {
  const headerInfo = getDeviceHeaderInfo();
  cacheDeviceHeaderInfo(headerInfo);
  return headerInfo;
}

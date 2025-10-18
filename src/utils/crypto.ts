import CryptoJS from 'crypto-js';

/**
 * 加密工具类
 * @description 提供密码加密、数据加密等加密相关功能
 */

/**
 * MD5 加密
 * @param text 待加密的文本
 * @returns string 加密后的字符串
 */
export function encryptPassword(password: string): string {
  if (!password) {
    return '';
  }
  
  return CryptoJS.MD5(password).toString();
}

/**
 * SHA256 加密
 * @param text 待加密的文本
 * @returns string 加密后的字符串
 */
export function encryptSHA256(text: string): string {
  if (!text) {
    return '';
  }
  
  return CryptoJS.SHA256(text).toString();
}

/**
 * AES 加密
 * @param text 待加密的文本
 * @param key 加密密钥
 * @returns string 加密后的字符串
 */
export function encryptAES(text: string, key: string): string {
  if (!text || !key) {
    return '';
  }
  
  const encrypted = CryptoJS.AES.encrypt(text, key).toString();
  return encrypted;
}

/**
 * AES 解密
 * @param encryptedText 加密的文本
 * @param key 解密密钥
 * @returns string 解密后的字符串
 */
export function decryptAES(encryptedText: string, key: string): string {
  if (!encryptedText || !key) {
    return '';
  }
  
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedText, key);
    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error('AES解密失败:', error);
    return '';
  }
}

/**
 * Base64 编码
 * @param text 待编码的文本
 * @returns string 编码后的字符串
 */
export function encodeBase64(text: string): string {
  if (!text) {
    return '';
  }
  
  return CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(text));
}

/**
 * Base64 解码
 * @param encodedText 编码的文本
 * @returns string 解码后的字符串
 */
export function decodeBase64(encodedText: string): string {
  if (!encodedText) {
    return '';
  }
  
  try {
    return CryptoJS.enc.Base64.parse(encodedText).toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error('Base64解码失败:', error);
    return '';
  }
}

/**
 * 从user_sign中提取SDKAppID
 * @param userSig 用户签名（包含TLS信息）
 * @returns string SDKAppID
 */
export function extractSdkAppIdFromUserSig(userSig: string): string {
  if (!userSig) {
    console.error('❌ userSig为空');
    return '';
  }
  
  console.log('🔍 从user_sign中提取SDKAppID:', userSig.substring(0, 50) + '...');
  
  try {
    console.log('原始 UserSig:', userSig);
    
    // URL 安全的 Base64 解码
    const urlSafeB64 = userSig.replace(/-/g, '+').replace(/_/g, '/');
    
    // 添加 padding
    let padded = urlSafeB64;
    while (padded.length % 4 !== 0) {
      padded += '=';
    }
    
    let decoded;
    try {
      decoded = atob(padded);
      console.log('URL安全 Base64 解码结果:', decoded);
    } catch (error) {
      console.warn('Base64解码失败:', error);
      console.log('尝试直接使用原始字符串...');
      // 如果解码失败，尝试直接使用原始字符串
      decoded = urlSafeB64;
    }
    
    // 查看是否是 JSON 格式
    if (decoded.includes('{') && decoded.includes('}')) {
      const jsonMatch = decoded.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const jsonStr = jsonMatch[0];
        const userSigData = JSON.parse(jsonStr);
        console.log('解析成功:', userSigData);
        
        // 提取SDKAppID
        const sdkAppId = userSigData['TLS.sdkappid'];
        if (sdkAppId && !isNaN(Number(sdkAppId))) {
          console.log('✅ 成功提取SDKAppID:', sdkAppId);
          return String(sdkAppId);
        } else {
          console.error('❌ 无法从user_sign中提取有效的SDKAppID:', sdkAppId);
          return '20023283'; // 兜底返回
        }
      }
    }
    
    console.log('可能不是标准 Base64 JSON 格式，使用兜底值');
    return '20023283'; // 兜底返回
    
  } catch (error) {
    console.error('解析错误:', error);
    return '20023283'; // 兜底返回
  }
}

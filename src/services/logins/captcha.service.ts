import { request } from '../../utils/request';
import { CaptchaResponse } from './types';

/**
 * 验证码服务
 * @description 提供图形验证码、短信验证码等验证码相关服务
 */
export class CaptchaService {
  private static instance: CaptchaService;
  
  private constructor() {}
  
  /**
   * 获取单例实例
   */
  public static getInstance(): CaptchaService {
    if (!CaptchaService.instance) {
      CaptchaService.instance = new CaptchaService();
    }
    return CaptchaService.instance;
  }

  /**
   * 获取图形验证码（无入参）
   * @returns Promise<CaptchaResponse | null>
   */
  public async getImageCaptcha(): Promise<CaptchaResponse | null> {
    try {
      const result = await request({
        url: '/v1/verify_code/image_captcha',
        method: 'post',
        showTips: true
      });
      
      console.log('图形验证码获取成功:', result);
      return result;
    } catch (error) {
      console.error('获取图形验证码失败:', error);
      return null;
    }
  }

  // /**
  //  * 获取短信验证码（占位，未启用）
  //  * @param phone 手机号
  //  * @param type 验证码类型
  //  * @returns Promise<boolean>
  //  */
  // public async getSmsCaptcha(phone: string, type: string = 'register'): Promise<boolean> {
  //   return false;
  // }

  // /**
  //  * 验证验证码（占位，未启用）
  //  * @param vid 验证码ID
  //  * @param code 验证码
  //  * @returns Promise<boolean>
  //  */
  // public async verifyCaptcha(vid: string, code: string): Promise<boolean> {
  //   return false;
  // }
}

// 导出单例实例
export const captchaService = CaptchaService.getInstance();

// 导出便捷方法
export const getImageCaptcha = () => captchaService.getImageCaptcha();
// export const getSmsCaptcha = (phone: string, type?: string) => captchaService.getSmsCaptcha(phone, type);
// export const verifyCaptcha = (vid: string, code: string) => captchaService.verifyCaptcha(vid, code);

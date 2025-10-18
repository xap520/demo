import { request } from '../../utils/request';
import { 
  RegisterRequest, 
  RegisterResponse, 
  RegisterFormData,
  LoginFormData,
  LoginRequest,
  LoginResponse
} from './types';
import { getDeviceInfo, getDeviceModelString } from '../../utils/device';
import { encryptPassword } from '../../utils/crypto';
import { CHAT_TOKEN } from '../../constants/common/cacheKey';

/**
 * 认证服务
 * @description 提供用户注册、登录等认证相关服务
 */
export class AuthService {
  private static instance: AuthService;
  
  private constructor() {}
  
  /**
   * 获取单例实例
   */
  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  /**
   * 用户注册
   * @param formData 注册表单数据
   * @returns Promise<RegisterResponse | null>
   */
  public async register(formData: RegisterFormData): Promise<RegisterResponse | null> {
    try {
      // 获取设备信息
      const deviceInfo = getDeviceInfo();
      
      // 构建注册请求参数
      const registerData: RegisterRequest = {
        register_type: 0, // 普通注册
        invitation_code: formData.invitation_code,
        vid: formData.vid || '', // 验证码ID
        code: formData.captcha_code || '', // 验证码
        device_id: deviceInfo.device_id,
        plat: 10, // 固定传 10
        auto_login: formData.auto_login,
        model: getDeviceModelString(), // 设备型号信息
        os_version: deviceInfo.os_version, // 系统版本
        user: {
          account: formData.account,
          password: encryptPassword(formData.password), // MD5 加密
          confirm_password: encryptPassword(formData.confirm_password) // MD5 加密
        }
      };

      const result = await request({
        url: '/v1/chat/account/register',
        method: 'post',
        data: registerData,
        showTips: true
      });

      if (result && result.data && result.data.chat_token && result.data.user_info) {
        console.log('注册成功:', result);
        
        // 存储 CHAT_TOKEN 到 localStorage
        try {
          localStorage.setItem(CHAT_TOKEN, result.data.chat_token);
        } catch (error) {
          console.warn('Failed to save chat token:', error);
        }
        
        // 存储 LOGIN_SITE_INFO 到 localStorage
        try {
          const loginSiteInfo = {
            token: result.data.chat_token,
            client_type: result.data.client_type || 0,
            user_info: result.data.user_info,
            // 添加IM相关数据
            sdk_id: result.data.sdk_id,
            user_sign: result.data.user_sign
          };
          localStorage.setItem('LOGIN_SITE_INFO', JSON.stringify(loginSiteInfo));
          console.log('LOGIN_SITE_INFO已存储:', loginSiteInfo);
        } catch (error) {
          console.warn('Failed to save LOGIN_SITE_INFO:', error);
        }
        
        // // 如果设置了自动登录，直接返回登录结果
        // if (formData.auto_login) {
        //   return result;
        // }
        
        return result;
      } else {
        console.error('注册失败: 响应数据格式错误', result);
        return null;
      }
    } catch (error) {
      console.error('注册失败:', error);
      return null;
    }
  }

  /**
   * 用户登录
   * @param formData 登录表单数据
   * @returns 登录结果
   */
  public async login(formData: LoginFormData): Promise<LoginResponse | null> {
    try {
      const deviceInfo = getDeviceInfo();
      
      const loginData: LoginRequest = {
        account: formData.account,
        password: encryptPassword(formData.password),
        device_id: deviceInfo.device_id,
        plat: 10, // 固定传 10
        model: getDeviceModelString(), // 设备型号信息
        os_version: deviceInfo.os_version, // 系统版本
        ...(formData.captcha_code && {
          vid: formData.vid,
          code: formData.captcha_code
        })
      };

      const result = await request({
        url: '/v1/chat/account/login',
        method: 'post',
        data: loginData,
        showTips: true
      });

      if (result && result.data && result.data.user_info) {
        console.log('登录成功:', result);
        
        // 存储 CHAT_TOKEN 到 localStorage
        try {
          localStorage.setItem(CHAT_TOKEN, result.data.chat_token);
          console.log('Token已存储到localStorage');
          console.log('验证存储:', localStorage.getItem(CHAT_TOKEN));
        } catch (error) {
          console.warn('Failed to save chat token:', error);
        }
        
        // 存储 LOGIN_SITE_INFO 到 localStorage
        try {
          const loginSiteInfo = {
            token: result.data.chat_token,
            client_type: result.data.client_type || 0,
            user_info: result.data.user_info,
            // 添加IM相关数据
            sdk_id: result.data.sdk_id,
            user_sign: result.data.user_sign
          };
          localStorage.setItem('LOGIN_SITE_INFO', JSON.stringify(loginSiteInfo));
          console.log('LOGIN_SITE_INFO已存储:', loginSiteInfo);
        } catch (error) {
          console.warn('Failed to save LOGIN_SITE_INFO:', error);
        }
        
        return result as LoginResponse;
      } else {
        console.error('登录失败: 响应数据格式错误', result);
        return null;
      }
    } catch (error) {
      console.error('登录失败:', error);
      return null;
    }
  }

  // /**
  //  * 验证邀请码（占位，未启用）
  //  * @param invitationCode 邀请码
  //  * @returns Promise<boolean>
  //  */
  // public async validateInvitationCode(invitationCode: string): Promise<boolean> {
  //   return false;
  // }

  // /**
  //  * 检查账号是否已存在（占位，未启用）
  //  * @param account 账号
  //  * @returns Promise<boolean>
  //  */
  // public async checkAccountExists(account: string): Promise<boolean> {
  //   return false;
  // }

  /**
   * 处理注册错误
   * @param error 错误对象
   * @returns 用户友好的错误信息
   */
  public handleRegisterError(): string {
    // if (error?.code) {
    //   const errorMessages: Record<number, string> = {
    //     1001: '账号已存在，请更换其他账号',
    //     1002: '邀请码无效，请检查后重试',
    //     1003: '验证码错误，请重新获取',
    //     1004: '密码格式不正确',
    //     1005: '两次密码输入不一致',
    //     1006: '账号格式不正确，请输入5-16位数字或字母',
    //     1007: '系统繁忙，请稍后重试',
    //     1008: '注册失败，请联系客服'
    //   };
    //   
    //   return errorMessages[error.code] || '注册失败，请稍后重试';
    // }
    
    return '网络错误，请检查网络连接后重试';
  }

  /**
   * 处理登录错误
   * @param error 错误对象
   * @returns 用户友好的错误信息
   */
  public handleLoginError(): string {
    // if (error?.code) {
    //   const errorMessages: Record<number, string> = {
    //     2001: '账号或密码错误',
    //     2002: '账号不存在',
    //     2003: '密码错误',
    //     2004: '账号已被锁定',
    //     2005: '验证码错误',
    //     2006: '登录失败次数过多，请稍后重试',
    //     2007: '系统繁忙，请稍后重试'
    //   };
    //   
    //   return errorMessages[error.code] || '登录失败，请稍后重试';
    // }
    
    return '网络错误，请检查网络连接后重试';
  }
}

// 导出单例实例
export const authService = AuthService.getInstance();

// 导出便捷方法
export const register = (formData: RegisterFormData) => authService.register(formData);
export const login = (formData: LoginFormData) => authService.login(formData);
// export const validateInvitationCode = (code: string) => authService.validateInvitationCode(code);
export const handleRegisterError = () => authService.handleRegisterError();
export const handleLoginError = () => authService.handleLoginError();

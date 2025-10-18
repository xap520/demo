import { RegisterFormData, LoginFormData } from './types';

/**
 * 表单验证服务
 * @description 提供注册、登录表单的验证逻辑
 */
export class ValidationService {
  private static instance: ValidationService;
  
  private constructor() {}
  
  /**
   * 获取单例实例
   */
  public static getInstance(): ValidationService {
    if (!ValidationService.instance) {
      ValidationService.instance = new ValidationService();
    }
    return ValidationService.instance;
  }

  /**
   * 验证账号格式
   * @param account 账号
   * @returns 验证结果
   */
  public validateAccount(account: string): { valid: boolean; message: string } {
    if (!account) {
      return { valid: false, message: '请输入账号' };
    }
    
    if (account.length < 5 || account.length > 16) {
      return { valid: false, message: '账号长度应为5-16位' };
    }
    
    if (!/^[a-zA-Z0-9]+$/.test(account)) {
      return { valid: false, message: '账号只能包含数字和字母' };
    }
    
    return { valid: true, message: '' };
  }

  /**
   * 验证密码格式
   * @param password 密码
   * @returns 验证结果
   */
  public validatePassword(password: string): { valid: boolean; message: string } {
    if (!password) {
      return { valid: false, message: '请输入密码' };
    }
    
    if (password.length < 8 || password.length > 16) {
      return { valid: false, message: '密码长度应为8-16位' };
    }
    
    if (!/^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z\d]{8,16}$/.test(password)) {
      return { valid: false, message: '密码必须包含数字和字母' };
    }
    
    return { valid: true, message: '' };
  }

  /**
   * 验证确认密码
   * @param password 原密码
   * @param confirmPassword 确认密码
   * @returns 验证结果
   */
  public validateConfirmPassword(password: string, confirmPassword: string): { valid: boolean; message: string } {
    if (!confirmPassword) {
      return { valid: false, message: '请确认密码' };
    }
    
    if (password !== confirmPassword) {
      return { valid: false, message: '两次密码输入不一致' };
    }
    
    return { valid: true, message: '' };
  }

  /**
   * 验证邀请码
   * @param invitationCode 邀请码
   * @returns 验证结果
   */
  public validateInvitationCode(invitationCode: string): { valid: boolean; message: string } {
    if (!invitationCode) {
      return { valid: false, message: '请输入邀请码' };
    }
    
    if (invitationCode.length < 4) {
      return { valid: false, message: '邀请码格式不正确' };
    }
    
    return { valid: true, message: '' };
  }


  /**
   * 验证注册表单
   * @param formData 注册表单数据
   * @returns 验证结果
   */
  public validateRegisterForm(formData: RegisterFormData): { valid: boolean; errors: Record<string, string> } {
    const errors: Record<string, string> = {};
    
    // 验证账号
    const accountResult = this.validateAccount(formData.account);
    if (!accountResult.valid) {
      errors.account = accountResult.message;
    }
    
    // 验证密码
    const passwordResult = this.validatePassword(formData.password);
    if (!passwordResult.valid) {
      errors.password = passwordResult.message;
    }
    
    // 验证确认密码
    const confirmPasswordResult = this.validateConfirmPassword(formData.password, formData.confirm_password);
    if (!confirmPasswordResult.valid) {
      errors.confirm_password = confirmPasswordResult.message;
    }
    
    // 验证邀请码
    const invitationCodeResult = this.validateInvitationCode(formData.invitation_code);
    if (!invitationCodeResult.valid) {
      errors.invitation_code = invitationCodeResult.message;
    }
    
    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }

  /**
   * 验证登录表单
   * @param formData 登录表单数据
   * @returns 验证结果
   */
  public validateLoginForm(formData: LoginFormData): { valid: boolean; errors: Record<string, string> } {
    const errors: Record<string, string> = {};
    
    // 验证账号
    const accountResult = this.validateAccount(formData.account);
    if (!accountResult.valid) {
      errors.account = accountResult.message;
    }
    
    // 验证密码
    if (!formData.password) {
      errors.password = '请输入密码';
    }
    
    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }
}

// 导出单例实例
export const validationService = ValidationService.getInstance();

// 导出便捷方法
export const validateAccount = (account: string) => validationService.validateAccount(account);
export const validatePassword = (password: string) => validationService.validatePassword(password);
export const validateConfirmPassword = (password: string, confirmPassword: string) => 
  validationService.validateConfirmPassword(password, confirmPassword);
export const validateInvitationCode = (invitationCode: string) => validationService.validateInvitationCode(invitationCode);
export const validateRegisterForm = (formData: RegisterFormData) => validationService.validateRegisterForm(formData);
export const validateLoginForm = (formData: LoginFormData) => validationService.validateLoginForm(formData);

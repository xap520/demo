/**
 * 登录注册模块
 * @description 提供用户登录、注册、验证码等认证相关服务
 */

// 导出类型
export type {
  UserInfo,
  RegisterResponse,
  RegisterRequest,
  CaptchaRequest,
  CaptchaResponse,
  DeviceInfo,
  RegisterFormData,
  LoginFormData,
  ApiError,
  RegisterStatus,
  LoginStatus
} from './types';

// 导出认证服务
export {
  authService,
  register,
  login,
//   validateInvitationCode,
//   checkAccountExists,
  handleRegisterError,
  handleLoginError
} from './auth.service';

// 导出验证码服务
export {
  captchaService,
  getImageCaptcha,
//   getSmsCaptcha,
//   verifyCaptcha
} from './captcha.service';

// 导出验证服务
export {
  validationService,
  validateAccount,
  validatePassword,
  validateConfirmPassword,
//   validateInvitationCode as validateInvitationCodeFormat,
  validateRegisterForm,
  validateLoginForm
} from './validation.service';

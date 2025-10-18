/**
 * 登录注册相关类型定义
 */

// 用户基础信息
export interface UserInfo {
  user_id: string;
  im_id: string;         // 腾讯IM用户ID
  user_type: number;
  nickname: string;
  face_url: string;
  create_time: number;
  account: string;
  phone_number: string;
  area_code?: string;
  email?: string;
  gender?: number;
  birth_time?: number;
  level?: number;
  allow_vibration?: number;
  allow_beep?: number;
  allow_add_friend?: number;
  add_friend_limit?: number;
}

// 注册响应数据
export interface RegisterResponse {
  chat_token: string;
  sdk_id: string;        // 腾讯IM SDKAppID (加密)
  user_sign: string;     // 腾讯IM用户签名
  client_type: number;   // 客户端类型：0=完整功能，1=基础功能
  user_info: UserInfo;
}

// 注册请求参数
export interface RegisterRequest {
  register_type: number;
  invitation_code: string;
  vid?: string;
  code?: string;
  device_id: string;
  plat: number;
  auto_login: boolean;
  model?: string;
  user: {
    account: string;
    password: string;
    confirm_password: string;
  };
  os_version?: string;
  allow_vibration?: number;
  allow_beep?: number;
  allow_add_friend?: number;
  add_friend_limit?: number;
  email_bind_log?: number;
  global_recv_msg_opt?: number;
  im_id?: string;
  client_type?: number;
}

// 验证码请求参数
export interface CaptchaRequest {
  type?: string;
  width?: number;
  height?: number;
}

// 验证码响应数据
export interface CaptchaResponse {
  data?: {
    vid: string;
    image: string;
    code?: string;
  };
  vid?: string;
  image?: string;
  code?: string;
}

// 设备信息
export interface DeviceInfo {
  device_id: string;
  platform: number;
  user_agent: string;
  model?: string;           // 设备型号
  brand?: string;           // 设备品牌
  os_version?: string;      // 系统版本
  screen_size?: string;     // 屏幕尺寸
  is_tablet?: boolean;      // 是否为平板
}

// 注册表单数据
export interface RegisterFormData {
  account: string;
  password: string;
  confirm_password: string;
  invitation_code: string;
  auto_login: boolean;
  vid?: string; // 验证码ID
  captcha_code?: string; // 验证码
}

// 登录表单数据
export interface LoginFormData {
  account: string;
  password: string;
  captcha_code?: string;
  vid?: string;
}

// 登录请求体
export interface LoginRequest {
  account: string;
  password: string;
  device_id: string;
  plat: number;
  vid?: string;
  code?: string;
  model?: string;           // 设备型号
  os_version?: string;      // 系统版本
}

// 登录响应
export interface LoginResponse {
  data: {
    chat_token: string;
    sdk_id: string;        // 腾讯IM SDKAppID (加密)
    user_sign: string;     // 腾讯IM用户签名
    client_type: number;   // 客户端类型：0=完整功能，1=基础功能
    user_info: UserInfo;
  };
}

// 错误信息
export interface ApiError {
  code: number;
  message: string;
  details?: any;
}

// 注册状态
export type RegisterStatus = 'idle' | 'loading' | 'success' | 'error';

// 登录状态
export type LoginStatus = 'idle' | 'loading' | 'success' | 'error';

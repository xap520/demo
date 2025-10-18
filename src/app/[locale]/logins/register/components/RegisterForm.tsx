"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./RegisterForm.module.scss";
import Header from '@/app/components/Header';
import { Modal } from 'antd-mobile';

// 导入图片资源
import userIcon from '@/images/ucoin/user.png';
import loginBanner from '@/images/ucoin/login_banner.png';
import phoneIcon from '@/images/ucoin/phone.png';
import lockIcon from '@/images/ucoin/lock.png';
import passwordViewIcon from '@/images/ucoin/password_view.png';
import earthIcon from '@/images/ucoin/earth.png';
import customerServiceIcon from '@/images/ucoin/customer_service.png';
import closePng from '@/images/ucoin/close.png';
import refreshPng from '@/images/ucoin/refresh.png';

// 导入服务
import { 
  register, 
  getImageCaptcha,
  validateRegisterForm,
  handleRegisterError 
} from '@/services/logins';
import Toast from '@/components/Toast';
import { RegisterFormData, RegisterStatus } from '@/services/logins/types';

export default function RegisterForm(){
  const router = useRouter();
  
  const [formData, setFormData] = useState<RegisterFormData>({
    account: '',
    password: '',
    confirm_password: '',
    invitation_code: '',
    auto_login: true
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registerStatus, setRegisterStatus] = useState<RegisterStatus>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [showCaptchaModal, setShowCaptchaModal] = useState(false);
  const [captchaImg, setCaptchaImg] = useState('');
  const [captchaVid, setCaptchaVid] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  
  // 获取图形验证码
  const fetchCaptcha = async () => {
    try {
      const result = await getImageCaptcha();
      if (result && result?.data) {
        setCaptchaImg(result?.data?.image);
        setCaptchaVid(result?.data?.vid);
      }
    } catch (error) {
      console.error('获取验证码失败:', error);
    }
  };
  
  // 处理输入变化
  const handleInputChange = (field: keyof RegisterFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // 清除对应字段的错误
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };
  
  const showCaptcha = () => {
    setShowCaptchaModal(true);
    fetchCaptcha();
  };
  
  // 验证码弹窗提交
  const handleCaptchaSubmit = () => {
    if (!captchaCode) {
      setErrors({ submit: '请输入图形验证码' });
      return;
    }
    setShowCaptchaModal(false);

    handleRegisterSubmit();
  };
  
  // 处理表单提交（先显示验证码）
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 表单验证
    const validation = validateRegisterForm(formData);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    
    showCaptcha();
  };
  
  // 实际注册提交
  const handleRegisterSubmit = async () => {
    setRegisterStatus('loading');
    setErrors({});
    
    try {
      const registerData = {
        ...formData,
        vid: captchaVid,
        captcha_code: captchaCode
      };
      
      const result = await register(registerData);
      if (result) {
        setRegisterStatus('success');
        Toast.success('注册成功');
        
        // 初始化IM SDK
        if (result.sdk_id && result.user_sign && result.user_info?.im_id) {
          try {
            const imStore = (await import('@/stores/im.store')).default;
            imStore.setIMConfig(result.sdk_id, result.user_info.im_id, result.user_sign);
            
            // 异步初始化IM，不阻塞页面跳转
            imStore.initializeIM().then(async () => {
              const loginResult = await imStore.loginIM();
              if (loginResult) {
                console.log('【IM】登录成功');
              } else {
                console.error('【IM】登录失败');
              }
            }).catch((error) => {
              console.error('【IM】初始化失败:', error);
            });
          } catch (error) {
            console.error('【IM】初始化过程出错:', error);
          }
        }
        
        // 触发登录状态变化事件
        window.dispatchEvent(new CustomEvent('loginStateChange'));
        // 注册成功，自动登录，直接跳转到首页
        setTimeout(() => {
          router.push('/wallet');
        }, 1000);
      } else {
        setRegisterStatus('error');
        Toast.error('注册失败，请稍后重试');
      }
    } catch {
      setRegisterStatus('error');
      const errorMessage = handleRegisterError();
      Toast.error(errorMessage);
    }
  };
  
  return (
    <div className={styles.container}>
      <Header title="注册账号" />
      <div className={styles.content}>
        <div className={styles.hero}>
          <img src={loginBanner} alt="banner" className={styles.bannerImg} />
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <img src={userIcon} alt="username" className={styles.inputIconImg} />
            <input 
              className={`${styles.input} ${errors.account ? styles.inputError : ''}`}
              placeholder="用户名5-16位数字或字母" 
              maxLength={16}
              value={formData.account}
              onChange={(e) => handleInputChange('account', e.target.value)}
            />
            {errors.account && <span className={styles.errorText}>{errors.account}</span>}
          </div>

          <div className={styles.inputGroup}>
            <img src={lockIcon} alt="lock" className={styles.inputIconImg} />
            <input 
              className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
              placeholder="密码8-16位数字+字母" 
              type={showPassword ? "text" : "password"}
              maxLength={16}
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
            />
            <img 
              src={passwordViewIcon} 
              alt="view" 
              className={styles.toggleIcon}
              onClick={() => setShowPassword(!showPassword)}
            />
            {errors.password && <span className={styles.errorText}>{errors.password}</span>}
          </div>

          <div className={styles.inputGroup}>
            <img src={lockIcon} alt="lock" className={styles.inputIconImg} />
            <input 
              className={`${styles.input} ${errors.confirm_password ? styles.inputError : ''}`}
              placeholder="确认密码8-16位数字+字母" 
              type={showConfirmPassword ? "text" : "password"}
              maxLength={16}
              value={formData.confirm_password}
              onChange={(e) => handleInputChange('confirm_password', e.target.value)}
            />
            <img 
              src={passwordViewIcon} 
              alt="view" 
              className={styles.toggleIcon}
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            />
            {errors.confirm_password && <span className={styles.errorText}>{errors.confirm_password}</span>}
          </div>

          <div className={styles.inputGroup}>
            <img src={phoneIcon} alt="invite" className={styles.inputIconImg} />
            <input 
              className={`${styles.input} ${errors.invitation_code ? styles.inputError : ''}`}
              placeholder="输入邀请码" 
              value={formData.invitation_code}
              onChange={(e) => handleInputChange('invitation_code', e.target.value)}
            />
            {errors.invitation_code && <span className={styles.errorText}>{errors.invitation_code}</span>}
          </div>


          <button 
            type="submit" 
            className={`${styles.submitButton} ${registerStatus === 'loading' ? styles.loading : ''}`}
            disabled={registerStatus === 'loading'}
          >
            {registerStatus === 'loading' ? '注册中...' : '立即注册'}
          </button>
        </form>

        <div className={styles.footer}>
          <div className={styles.footerItem}>
            <img src={earthIcon} alt="earth" className={styles.footerIcon} />
            <span> 切换线路</span>
          </div>
          <div className={styles.footerItem}>
            <img src={customerServiceIcon} alt="cs" className={styles.footerIcon} />
            <span> 在线客服</span>
          </div>
        </div>

        <div className={styles.version}>V6.0.2</div>
      </div>
      
      {/* 图形验证码弹窗 */}
      <Modal
        visible={showCaptchaModal}
        content={
          <div className={styles.captchaModalContent}>
            <div className={styles.captchaTitle}>请输入图案的值</div>
            <div className={styles.captchaImgWrap}>
              {captchaImg && <img src={captchaImg} alt="captcha" className={styles.captchaImg} />}
            </div>
            <div className={styles.captchaFormRow}>
              <input
                className={styles.captchaInput}
                placeholder="请输入"
                value={captchaCode}
                onChange={e => setCaptchaCode(e.target.value)}
              />
              <button className={styles.captchaModalBtn} onClick={handleCaptchaSubmit}>提交</button>
            </div>
            <div className={styles.captchaModalFooter}>
              <span className={styles.captchaCloseBtn} onClick={() => {
                setShowCaptchaModal(false);
                setCaptchaCode('');
                setCaptchaVid('');
                setCaptchaImg('');
              }} title="关闭">
                <img src={closePng} alt="关闭" style={{ width: 20, height: 20 }} />
              </span>
              <span className={styles.captchaRefreshBtn} onClick={fetchCaptcha} title="刷新验证码">
                <img src={refreshPng} alt="刷新" style={{ width: 20, height: 20 }} />
              </span>
            </div>
          </div>
        }
        onClose={() => {
          setShowCaptchaModal(false);
          setCaptchaCode('');
          setCaptchaVid('');
          setCaptchaImg('');
        }}
        closeOnMaskClick
      />
    </div>
  );
}



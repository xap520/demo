"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from 'antd-mobile';
import styles from "./LoginForm.module.scss";
import { login, getImageCaptcha } from '@/services/logins';
import Toast from '@/components/Toast';

// 导入图片资源
import loginBanner from '@/images/ucoin/login_banner.png';
import phoneIcon from '@/images/ucoin/phone.png';
import lockIcon from '@/images/ucoin/lock.png';
import passwordViewIcon from '@/images/ucoin/password_view.png';
import earthIcon from '@/images/ucoin/earth.png';
import customerServiceIcon from '@/images/ucoin/customer_service.png';
import switchOpenIcon from '@/images/ucoin/switch_open.png';
import switchClosedIcon from '@/images/ucoin/switch_closed.png';
import closePng from '@/images/ucoin/close.png';
import refreshPng from '@/images/ucoin/refresh.png';

export default function LoginForm() {
  const [remember, setRemember] = useState(false);
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  
  const [showCaptchaModal, setShowCaptchaModal] = useState(false);
  const [captchaImg, setCaptchaImg] = useState('');
  const [captchaVid, setCaptchaVid] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [loginStatus, setLoginStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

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

  const showCaptcha = () => {
    setShowCaptchaModal(true);
    fetchCaptcha();
  };

  const handleCaptchaSubmit = () => {
    if (!captchaCode) {
      Toast.error('请输入图形验证码');
      return;
    }
    setShowCaptchaModal(false);
    handleLoginSubmit();
  };

  const handleLogin = async () => {
    if (!account) {
      Toast.error('请输入账号');
      return;
    }
    if (!password) {
      Toast.error('请输入密码');
      return;
    }
    showCaptcha();
  };

  const handleLoginSubmit = async () => {
    setLoginStatus('loading');
    
    try {
      const res = await login({ 
        account, 
        password,
        vid: captchaVid,
        captcha_code: captchaCode
      });
      if (res) {
        setLoginStatus('success');
        console.log('登录成功:', res);
        Toast.success('登录成功');
        
        // 初始化IM SDK
        if (res.data?.sdk_id && res.data?.user_sign && res.data?.user_info?.im_id) {
          try {
            const imStore = (await import('@/stores/im.store')).default;
            imStore.setIMConfig(res.data.sdk_id, res.data.user_info.im_id, res.data.user_sign);
            
            // 异步初始化IM，不阻塞页面跳转
            imStore.initializeIM().then(async () => {
              const loginResult = await imStore.loginIM();
              if (loginResult) {
                console.log('【IM】登录成功');
              } else {
                console.error('【IM】登录失败');
              }
            }).catch(() => {
              console.error('【IM】初始化失败');
            });
      } catch {
        console.error('【IM】初始化过程出错');
          }
        }
        
        // 触发登录状态变化事件
        window.dispatchEvent(new CustomEvent('loginStateChange'));
        setTimeout(() => {
          router.replace('/wallet');
        }, 1500);
      } else {
        setLoginStatus('error');
        Toast.error('登录失败，请重试');
      }
    } catch {
      setLoginStatus('error');
      Toast.error('登录失败，请重试');
    }
  };
  
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.iconWrapper}>
          <img src={loginBanner} alt="banner" className={styles.iconImg} />
        </div>

        <div className={styles.title}>安全  快速  稳定</div>

        <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
          <div className={styles.inputGroup}>
            <img src={phoneIcon} alt="phone" className={styles.inputIconImg} />
            <input
              placeholder="请输入11位手机号"
              className={styles.input}
              inputMode="numeric"
              maxLength={11}
              value={account}
              onChange={(e) => setAccount(e.target.value)}
            />
          </div>

          <div className={styles.inputGroup}>
            <img src={lockIcon} alt="lock" className={styles.inputIconImg} />
            <input
              placeholder="请输入8-16位登录密码"
              className={styles.input}
              type={showPassword ? "text" : "password"}
              maxLength={16}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <img 
              src={passwordViewIcon} 
              alt="view" 
              className={styles.toggleIcon}
              onClick={() => setShowPassword(!showPassword)}
            />
          </div>

          <div className={styles.options}>
            <div className={styles.rememberLabel} onClick={() => setRemember(!remember)}>
              <img 
                src={remember ? switchOpenIcon : switchClosedIcon} 
                alt="switch" 
                className={styles.switchIcon}
              />
              <span>记住密码</span>
            </div>
            {/* todo 忘记密码 */}
            <button className={styles.verificationLink}>忘记密码</button>
          </div>

          <button 
            type="submit"
            className={`${styles.loginButton} ${loginStatus === 'loading' ? styles.loading : ''}`}
            onClick={handleLogin}
            disabled={loginStatus === 'loading'}
          >
            {loginStatus === 'loading' ? '登录中...' : '立即登录'}
          </button>
        </form>

        <div className={styles.registerLink} onClick={() => router.push('/logins/register')}>注册账号</div>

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
      
      {/* 图形验证码弹窗（与注册页面完全一致） */}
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
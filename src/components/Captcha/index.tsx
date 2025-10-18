import Cookies from 'js-cookie';
import { useEffect } from 'react';

interface GeetestCaptchaProps {
  captchaId?: string; // 验证码 ID
  product?: 'popup' | 'bind' | 'float' | 'custom'; // Geetest 产品模式，可选，默认为 "bind"
  // eslint-disable-next-line no-unused-vars
  setShowCaptcha: (show: boolean) => void;
  // eslint-disable-next-line no-unused-vars
  callback?: (result: any) => void;
}

const GeetestCaptcha = ({
  captchaId = '28e6e3d5493ab7b717eb71827fda4ea4',
  product = 'bind',
  setShowCaptcha,
  callback
}: GeetestCaptchaProps) => {
  const validate = () => {
    const result = (window as any).captchaObj.getValidate();
    if (!result) {
      alert('请先完成验证！');
      return;
    }
    callback?.(result);
    setShowCaptcha(false);
  };

  const captchaHandler = (captchaObj: any) => {
    (window as any).captchaObj = captchaObj;
    captchaObj
      .appendTo('#captcha')
      .onReady(() => captchaObj.showCaptcha())
      .onSuccess(validate)
      .onClose(() => {
        captchaObj.destroy();
        setShowCaptcha(false);
      });
  };

  useEffect(() => {
    const langMap: Record<string, string> = { cn: 'zho', en: 'eng' };
    const cookieLang = Cookies.get('NEXT_LOCALE') || 'cn';
    const geetestLang = langMap[cookieLang] || 'zho';
    const captchaConfig = {
      captchaId,
      product,
      protocol: 'https://',
      language: geetestLang
    };

    try {
      (window as any).initGeetest4(captchaConfig, captchaHandler);
    } catch (error) {
      console.error('Geetest 初始化失败', error);
    }
  }, [captchaId, product]);

  return <div id='captcha'></div>;
};

export default GeetestCaptcha;

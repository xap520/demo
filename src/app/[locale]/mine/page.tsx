'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import styles from './MinePage.module.scss';
import copyIcon from '@/images/ucoin/mine/copy.png';
import rightIcon from '@/images/ucoin/mine/right.png';
// 交易模块图标
import buyIcon from '@/images/ucoin/mine/buy.png';
import sellIcon from '@/images/ucoin/mine/sell.png';
import publishIcon from '@/images/ucoin/mine/publish.png';
import miningIcon from '@/images/ucoin/mine/mining.png';
import accountIcon from '@/images/ucoin/mine/account.png';
import shareIcon from '@/images/ucoin/mine/share.png';
import commissionIcon from '@/images/ucoin/mine/commission.png';
import serviceIcon from '@/images/ucoin/mine/service.png';
// 系统设定和更多服务图标
import safeIcon from '@/images/ucoin/mine/safe.png';
import noticeIcon from '@/images/ucoin/mine/notice.png';
import lineIcon from '@/images/ucoin/mine/line.png';
import privacyIcon from '@/images/ucoin/mine/privacy.png';
import languageIcon from '@/images/ucoin/mine/language.png';
import safe2Icon from '@/images/ucoin/mine/safe2.png';
import deleteIcon from '@/images/ucoin/mine/delete.png';
import logoutIcon from '@/images/ucoin/mine/logout.png';

interface UserInfo {
  nickname: string;
  userId: string;
  avatar?: string;
}

interface LoginInfo {
  client_type: number;
  user_info: {
    nickname: string;
    im_id: string; // 旧字段，兜底
    user_id?: string; // 新字段
    face_url?: string;
  };
}
import { buildResourceUrl } from '@/utils/global';
import defaultAvatar from '@/images/ucoin/user.png';
import Toast from '@/components/Toast';

interface MenuItem {
  icon: any;
  title: string;
  path: string;
  subtitle?: string;
}

const MinePage = () => {
  const router = useRouter();
  const [userInfo, setUserInfo] = useState<UserInfo>({
    nickname: '',
    userId: ''
  });
  const [clientType, setClientType] = useState<number>(0);

  useEffect(() => {
    // 从localStorage获取用户信息
    const loginInfo = localStorage.getItem('LOGIN_SITE_INFO');
    if (loginInfo) {
      try {
        const parsed: LoginInfo = JSON.parse(loginInfo);
        setClientType(parsed.client_type || 0);
        if (parsed.user_info) {
          (async () => {
            const id = parsed.user_info.user_id || parsed.user_info.im_id || '';
            const avatarUrl = await buildResourceUrl(parsed.user_info.face_url || '');
            setUserInfo({
              nickname: parsed.user_info.nickname || '用户昵称',
              userId: id,
              avatar: avatarUrl
            });
          })();
        }
      } catch (error) {
        console.error('解析用户信息失败:', error);
      }
    }
  }, []);

  const handleCopyId = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(userInfo.userId);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = userInfo.userId;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      Toast.success('复制成功');
    } catch (e) {
      console.warn('复制失败:', e);
      Toast.error('复制失败');
    }
  };

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  // 交易模块菜单项
  const transactionMenus: MenuItem[] = [
    { icon: buyIcon, title: '我的买单', path: '/mine/buy-orders' },
    { icon: sellIcon, title: '我的卖单', path: '/mine/sell-orders' },
    { icon: publishIcon, title: '我的发布', path: '/mine/posts' },
    { icon: miningIcon, title: '申请挖矿', path: '/mine/mining' },
    { icon: accountIcon, title: '收款账号', path: '/mine/accounts' },
    { icon: shareIcon, title: '分享赚钱', subtitle: '月入百万', path: '/mine/share' },
    { icon: commissionIcon, title: '佣金费率配置', path: '/mine/commission' },
    { icon: serviceIcon, title: '在线客服', path: '/mine/support' }
  ];

  // 系统设定菜单项
  const systemMenus: MenuItem[] = [
    { icon: safeIcon, title: '安全中心', path: '/mine/security' },
    { icon: noticeIcon, title: '新消息通知', path: '/mine/notifications' },
    { icon: lineIcon, title: '线路选择', subtitle: '当前线路1', path: '/mine/line' },
    { icon: privacyIcon, title: '隐私', path: '/mine/privacy' },
    { icon: languageIcon, title: '语音', subtitle: '简体中文', path: '/mine/language' }
  ];

  // 更多服务菜单项
  const moreMenus: MenuItem[] = [
    { icon: safe2Icon, title: '安全中心', path: '/mine/help' },
    // { icon: 'ℹ️', title: '版本更新', subtitle: 'v1.0.3', path: '/mine/update' }, // 暂时隐藏
    // { icon: '🧹', title: '清除缓存', subtitle: '245.12K', path: '/mine/clear-cache' }, // 暂时隐藏
    { icon: deleteIcon, title: '清除消息气泡', path: '/mine/clear-messages' },
    { icon: logoutIcon, title: '退出登录', path: '/mine/logout' }
  ];

  return (
    <div className={styles.minePage}>
      {/* 用户信息区域 */}
      <div className={styles.userSection}>
        <div className={styles.userInfo}>
          <div className={styles.avatar}>
            <img 
              src={(userInfo.avatar || (defaultAvatar as unknown as string)) as unknown as string}
              alt={userInfo.nickname}
              className={styles.avatarImg}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).onerror = null;
                (e.currentTarget as HTMLImageElement).src = defaultAvatar as unknown as string;
              }}
            />
          </div>
          <div className={styles.userDetails}>
            <div className={styles.nickname}>{userInfo.nickname}</div>
            <div className={styles.userId}>
              ID:{userInfo.userId}
              <button className={styles.copyBtn} onClick={handleCopyId}>
                <img 
                  src={copyIcon} 
                  alt="复制" 
                  className={styles.copyIconImg}
                />
              </button>
            </div>
          </div>
        </div>
        <div className={styles.userAvatar}>
          {/* 右侧头像位置预留 */}
        </div>
        <div className={styles.arrow}>
          <img 
            src={rightIcon} 
            alt="进入" 
            className={styles.arrowIconImg}
          />
        </div>
      </div>

      {/* 交易模块 - 根据client_type判断是否显示 */}
      {clientType === 0 && (
        <div className={styles.menuSection}>
          <div className={styles.sectionTitle}>交易</div>
          {transactionMenus.map((menu, index) => (
            <div key={index} className={styles.menuItem} onClick={() => handleNavigate(menu.path)}>
              <div className={styles.menuIcon}>
                <img 
                  src={menu.icon} 
                  alt={menu.title} 
                  className={styles.menuIconImg}
                />
              </div>
              <div className={styles.menuContent}>
                <span className={styles.menuTitle}>{menu.title}</span>
                {menu.subtitle && <span className={styles.menuSubtitle}>{menu.subtitle}</span>}
              </div>
              <div className={styles.menuArrow}>
                <img 
                  src={rightIcon} 
                  alt="进入" 
                  className={styles.arrowIconImg}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 系统设定模块 */}
      <div className={styles.menuSection}>
        <div className={styles.sectionTitle}>系统设定</div>
        {systemMenus.map((menu, index) => (
          <div key={index} className={styles.menuItem} onClick={() => handleNavigate(menu.path)}>
            <div className={styles.menuIcon}>
              <img 
                src={menu.icon} 
                alt={menu.title} 
                className={styles.menuIconImg}
              />
            </div>
            <div className={styles.menuContent}>
              <span className={styles.menuTitle}>{menu.title}</span>
              {menu.subtitle && <span className={styles.menuSubtitle}>{menu.subtitle}</span>}
            </div>
            <div className={styles.menuArrow}>
              <img 
                src={rightIcon} 
                alt="进入" 
                className={styles.arrowIconImg}
              />
            </div>
          </div>
        ))}
      </div>

      {/* 更多服务模块 */}
      <div className={styles.menuSection}>
        <div className={styles.sectionTitle}>更多服务</div>
        {moreMenus.map((menu, index) => (
          <div key={index} className={styles.menuItem} onClick={() => handleNavigate(menu.path)}>
            <div className={styles.menuIcon}>
              <img 
                src={menu.icon} 
                alt={menu.title} 
                className={styles.menuIconImg}
              />
            </div>
            <div className={styles.menuContent}>
              <span className={styles.menuTitle}>{menu.title}</span>
              {menu.subtitle && <span className={styles.menuSubtitle}>{menu.subtitle}</span>}
            </div>
            <div className={styles.menuArrow}>
              <img 
                src={rightIcon} 
                alt="进入" 
                className={styles.arrowIconImg}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MinePage;

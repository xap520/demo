'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import styles from './AddFriendMenu.module.scss';
import iconGroup from '@/images/ucoin/mesaage/new_group.png';
import iconAddFriend from '@/images/ucoin/mesaage/add_friend.png';
import iconScan from '@/images/ucoin/mesaage/scan.png';

interface AddFriendMenuProps {
  visible: boolean;
  onClose: () => void;
  position: { top: number; right: number };
}

const AddFriendMenu: React.FC<AddFriendMenuProps> = ({ visible, onClose, position }) => {
  const router = useRouter();

  if (!visible) return null;

  const menuItems = [
    {
      icon: iconGroup,
      title: '发起群聊',
      onClick: () => {
        router.push('/message/create-group');
        onClose();
      }
    },
    {
      icon: iconAddFriend,
      title: '添加朋友',
      onClick: () => {
        router.push('/contact/add-friend');
        onClose();
      }
    },
    {
      icon: iconScan,
      title: '扫一扫',
      onClick: () => {
        console.log('扫一扫');
        onClose();
      }
    }
  ];

  return (
    <>
      {/* 遮罩层 */}
      <div className={styles.overlay} onClick={onClose} />
      
      {/* 菜单 */}
      <div 
        className={styles.menu}
        style={{
          top: position.top,
          right: position.right
        }}
      >
        <div className={styles.arrow} />
        {menuItems.map((item, index) => (
          <div 
            key={index}
            className={styles.menuItem}
            onClick={item.onClick}
          >
            <div className={styles.menuIcon}>
              <img src={item.icon as unknown as string} alt="icon" className={styles.menuIconImg} />
            </div>
            <div className={styles.menuContent}>
              <span className={styles.menuTitle}>{item.title}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default AddFriendMenu;

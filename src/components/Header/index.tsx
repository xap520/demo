'use client';

// utils
import { classNames } from '@/utils';
// styles
import './index.css';
import { ReactNode } from 'react';

interface HeaderPropsType {
  onClickLeft?: () => void; // 点击左边
  isHiddenLeft?: boolean; // 隐藏左边
  leftStyle?: StyleSheet; // 左边样式
  leftClass?: any; // 左边className
  left?: ReactNode | string; // 左边元素
  onClickCenter?: () => void; // 点击中间
  centerStyle?: any; // 中间样式
  centerClass?: any; // 中间className
  center?: ReactNode | string; // 中间元素
  onClickRight?: () => void; // 点击右边
  rightStyle?: StyleSheet; // 右边样式
  rightClass?: any; // 右边className
  right?: ReactNode | string; // 右边元素
}

const Header = (props: HeaderPropsType) => {
  const {
    left = <div className='op-header-left-icon' />,
    center = '',
    right = <div className='op-header-right-icon' />,
    onClickLeft,
    onClickRight
  } = props;

  const renderLeft = () => {
    return (
      <div
        className='op-header-left'
        onClick={() => {
          if (typeof onClickLeft === 'function') {
            onClickLeft();
          }
        }}
      >
        {left}
      </div>
    );
  };

  const renderCenter = () => {
    if (center) {
      return <div className='op-header-center'>{center}</div>;
    }
    return null;
  };

  const renderRight = () => {
    if (right) {
      return (
        <div
          className='op-header-right'
          onClick={() => {
            if (typeof onClickRight === 'function') {
              onClickRight();
            }
          }}
        >
          {right}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={classNames('op-header-container')}>
      {renderLeft()}
      {renderCenter()}
      {renderRight()}
    </div>
  );
};
export default Header;

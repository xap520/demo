'use client';
import React, { ReactNode, useEffect, useRef, useState } from 'react';
import BScroll from '@better-scroll/core';
import './index.css';

const TabScroll = (props: {
  data: Array<{
    label: string;
    value: any;
  }>;
  activeIndex?: number;
  // eslint-disable-next-line no-unused-vars
  TabItem: (tab: any, isActive: boolean) => ReactNode;
  // eslint-disable-next-line no-unused-vars
  onTabClick?: (_tab: any, currentIndex: number) => void;
}) => {
  const { data, TabItem, activeIndex = 0, onTabClick } = props;
  const scrollContainerRef = useRef(null) as any;
  const scrollContentRef = useRef(null) as any;
  const scrollInstance = useRef(null) as any;
  const [activeTab, setActiveTab] = useState(activeIndex);
  // const [showLeftShadow, setShowLeftShadow] = useState(false);
  // const [showRightShadow, setShowRightShadow] = useState(true);

  // const tabs = [
  //   { id: 1, name: '推荐' },
  //   { id: 2, name: '热门' },
  //   { id: 3, name: '科技前沿' },
  //   { id: 4, name: '数码产品' },
  //   { id: 5, name: '人工智能' },
  //   { id: 6, name: '编程开发' },
  //   { id: 7, name: '设计创意' },
  //   { id: 8, name: '游戏电竞' },
  //   { id: 9, name: '影视娱乐' },
  //   { id: 10, name: '体育运动' },
  //   { id: 11, name: '健康养生' },
  //   { id: 12, name: '旅行探险' },
  // ];

  // 初始化 Better-Scroll
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollInstance.current = new BScroll(scrollContainerRef.current, {
        scrollX: true,
        scrollY: false,
        click: true,
        bounce: false,
        probeType: 3
      });

      // // 监听滚动事件
      // scrollInstance.current.on('scroll', (pos:any) => {
      //   // 更新阴影显示状态
      //   setShowLeftShadow(pos.x < 0);
      //   setShowRightShadow(pos.x > scrollInstance.current.maxScrollX);
      // });

      // // 初始检查阴影状态
      // checkShadows();
    }

    return () => {
      if (scrollInstance.current) {
        scrollInstance.current.destroy();
      }
    };
  }, []);

  // // 检查是否显示左右阴影
  // const checkShadows = () => {
  //   if (scrollInstance.current) {
  //     const { x } = scrollInstance.current.getCurrentPos();
  //     setShowLeftShadow(x < 0);
  //     setShowRightShadow(x > scrollInstance.current.maxScrollX);
  //   }
  // };

  // 点击标签处理
  const handleTabClick = (index: number) => {
    setActiveTab(index);

    if (scrollInstance.current) {
      const tabElements = scrollContentRef.current.querySelectorAll('.op-tab-item');
      const targetTab = tabElements[index];

      // 计算目标位置
      const containerWidth = scrollContainerRef.current.clientWidth;
      const targetOffsetLeft = targetTab.offsetLeft;
      const targetWidth = targetTab.clientWidth;

      // 计算滚动位置（让标签在容器中间）
      const scrollTo = targetOffsetLeft - (containerWidth - targetWidth) / 2;

      // 滚动到目标位置
      scrollInstance.current.scrollTo(scrollTo, 0, 300);
    }
  };

  // 刷新滚动实例
  useEffect(() => {
    if (scrollInstance.current) {
      setTimeout(() => {
        scrollInstance.current.refresh();
        // checkShadows();
      }, 100);
    }
  }, [data]);

  return (
    <div className='op-tab-scroll-container'>
      <div className='op-tab-scroll-wrapper'>
        {/* {showLeftShadow && <div className="scroll-shadow left-shadow"></div>} */}
        <div ref={scrollContainerRef} className='op-tab-scroll-container'>
          <div ref={scrollContentRef} className='op-tab-scroll-content'>
            {data.map((tab, index) => (
              <div
                key={index}
                className={`op-tab-item`}
                onClick={() => {
                  handleTabClick(index);
                  if (typeof onTabClick !== 'undefined') {
                    onTabClick(tab, index);
                  }
                }}
              >
                {TabItem(tab, index === activeTab)}
              </div>
            ))}
          </div>
        </div>
        {/* {showRightShadow && <div className="scroll-shadow right-shadow"></div>} */}
      </div>
    </div>
  );
};

export default TabScroll;

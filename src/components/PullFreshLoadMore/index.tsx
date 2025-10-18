'use client';

import React, { useEffect, useRef, useState, useCallback, ReactNode } from 'react';
import BScroll from '@better-scroll/core';
import PullDown from '@better-scroll/pull-down';
import PullUp from '@better-scroll/pull-up';

import './index.css';

const ScrollView = (props: {
  pullDown?: boolean;
  pullUp?: boolean;
  children: ReactNode;
  onRefresh: () => void; // 下拉刷新回调函数
  onLoadMore: () => void; // 上拉加载回调函数
  pullDownTexts?: {
    pulling: '下拉刷新';
    pullingEnough: '释放刷新';
    refreshing: '加载中...';
    success: '刷新成功';
  };
  pullUpTexts?: {
    pulling: '上拉加载更多';
    pullingEnough: '释放加载';
    loading: '加载中...';
    noMore: '没有更多数据了';
  };
  hasMore: boolean; // 是否还有更多数据
  threshold?: number; // 下拉刷新阈值
  stop?: number; // 刷新后停留位置
  debounce?: number; // 防抖时间
}) => {
  const {
    hasMore = true,
    threshold = 70,
    stop = 50,
    pullUpTexts = {
      pulling: '上拉加载更多',
      pullingEnough: '释放加载',
      loading: '加载中...',
      noMore: '没有更多数据了'
    },
    pullDownTexts = {
      pulling: '下拉刷新',
      pullingEnough: '释放刷新',
      refreshing: '加载中...',
      success: '刷新成功'
    },
    children,
    onRefresh,
    onLoadMore,
    pullDown = true,
    pullUp = true
  } = props;
  // 注册插件

  BScroll.use(PullDown);
  BScroll.use(PullUp);
  const scrollContainerRef = useRef(null) as any;
  const scrollInstance = useRef(null) as any;
  const [pullDownStatus, setPullDownStatus] = useState('pulling'); // pulling, pullingEnough, refreshing, success
  const [pullUpStatus, setPullUpStatus] = useState('pulling'); // pulling, pullingEnough, loading, noMore
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  let timer = null as any;
  // 初始化 BetterScroll
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollInstance.current = new BScroll(scrollContainerRef.current, {
        scrollY: true,
        bounce: {
          top: true,
          bottom: hasMore
        },
        pullDownRefresh: {
          threshold: threshold,
          stop: stop
        },
        pullUpLoad: {
          threshold: -50
        },
        probeType: 3
      });

      // 监听下拉刷新事件
      // if (pullDown) {
      scrollInstance.current.on('pullingDown', handlePullDown);

      // }
      // if (pullUp) {
      // 监听上拉加载事件
      scrollInstance.current.on('pullingUp', handlePullUp);
      // }

      // 监听滚动位置
      scrollInstance.current.on('scroll', handleScroll);

      return () => {
        scrollInstance.current.destroy();
      };
    }
  }, []);

  // 监听数据加载状态变化
  useEffect(() => {
    // if (!pullDown) return;

    if (!isRefreshing && scrollInstance.current) {
      scrollInstance.current.finishPullDown();
      scrollInstance.current.refresh();
    }
  }, [isRefreshing]);

  useEffect(() => {
    // if (!pullUp) return;

    if (!isLoadingMore && scrollInstance.current) {
      scrollInstance.current.finishPullUp();
      scrollInstance.current.refresh();
    }
  }, [isLoadingMore]);

  // 监听是否有更多数据
  useEffect(() => {
    if (!pullUp) return;
    if (!hasMore) {
      setPullUpStatus('noMore');
    } else {
      setPullUpStatus('pulling');
    }
  }, [hasMore]);

  // 处理下拉刷新
  const handlePullDown = useCallback(async () => {
    if (isRefreshing) return;

    setPullDownStatus('refreshing');
    setIsRefreshing(true);

    try {
      await onRefresh?.();
      setPullDownStatus('success');

      // 刷新成功后延迟重置状态
      clearTimeout(timer);
      timer = setTimeout(() => {
        setPullDownStatus('pulling');
        setIsRefreshing(false);
      }, 300);
    } catch (error) {
      console.error(error);
      setPullDownStatus('pulling');
      setIsRefreshing(false);
    }
  }, [onRefresh, isRefreshing]);

  // 处理上拉加载
  const handlePullUp = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;

    setPullUpStatus('loading');
    setIsLoadingMore(true);

    try {
      await onLoadMore?.();
      setPullUpStatus('pulling');
    } catch (error) {
      console.error(error);
      setPullUpStatus('pulling');
    } finally {
      setIsLoadingMore(false);
    }
  }, [onLoadMore, isLoadingMore, hasMore]);

  // 处理滚动位置
  const handleScroll = useCallback(
    (pos: MouseEvent) => {
      if (isRefreshing || isLoadingMore) return;

      // 下拉状态判断
      if (pos.y > threshold) {
        setPullDownStatus('pullingEnough');
      } else if (pos.y > 0) {
        setPullDownStatus('pulling');
      }

      // 上拉状态判断
      if (pos.y < scrollInstance.current.maxScrollY - 50) {
        setPullUpStatus('pullingEnough');
      } else if (pos.y < scrollInstance.current.maxScrollY) {
        setPullUpStatus('pulling');
      }
    },
    [isRefreshing, isLoadingMore, threshold]
  );

  // 渲染下拉刷新区域
  const renderPullDown = () => (
    <div className='op-pulldown-wrapper'>
      <div className='op-loading-text'>
        {pullDownStatus === 'pulling' && pullDownTexts.pulling}

        {pullDownStatus === 'pullingEnough' && pullDownTexts.pullingEnough}
        {pullDownStatus === 'refreshing' && (
          <>
            <div className='op-loading-icon'></div>
            {pullDownTexts.refreshing}
          </>
        )}
        {pullDownStatus === 'success' && pullDownTexts.success}
      </div>
    </div>
  );

  // 渲染上拉加载区域
  const renderPullUp = () => (
    <div className='op-pullup-wrapper'>
      <div className='op-loading-text'>
        {pullUpStatus === 'pulling' && pullUpTexts.pulling}
        {pullUpStatus === 'pullingEnough' && pullUpTexts.pullingEnough}
        {pullUpStatus === 'loading' && (
          <>
            <div className='op-loading-icon'></div>
            {pullUpTexts.loading}
          </>
        )}
        {pullUpStatus === 'noMore' && pullUpTexts.noMore}
      </div>
    </div>
  );

  return (
    <div
      ref={scrollContainerRef}
      className='op-pull-container'
      style={{ height: '100%', overflow: 'hidden' }}
    >
      <div className='op-pull-content'>
        {pullDown && renderPullDown()}
        <div className='op-pull-list'>{children}</div>
        {pullUp && renderPullUp()}
      </div>
    </div>
  );
};

export default ScrollView;

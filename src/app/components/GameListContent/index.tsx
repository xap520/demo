'use client';
import DSwiper from '@/components/DSwiper';
import styles from './index.module.scss';

import PullFreshLoadMore from '@/components/PullFreshLoadMore';

export default (props: { data: Array<any> }) => {
  const { data } = props;

  const handleRefresh = async () => {
    console.log('下拉刷新');
  };
  const handleLoadMore = async () => {
    console.log('上拉加载');
  };

  return (
    <PullFreshLoadMore
      pullDown={false}
      pullUp={false}
      onRefresh={handleRefresh}
      hasMore={true}
      onLoadMore={handleLoadMore}
    >
      <DSwiper
        slidesData={data}
        SwiperItem={(itemData) => {
          return <div className={styles.swiperItem}>{itemData}</div>;
        }}
      />
    </PullFreshLoadMore>
  );
};

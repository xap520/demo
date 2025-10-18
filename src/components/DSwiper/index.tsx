'use client';

import { Virtual } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';

import 'swiper/css';
import 'swiper/css/virtual';
import { ReactNode } from 'react';

const DSwiper = (props: {
  slidesData: Array<any>;

  // eslint-disable-next-line no-unused-vars
  SwiperItem: (data: any) => ReactNode;
}) => {
  const { slidesData, SwiperItem } = props;

  // const swiper = useSwiper();
  // swiper.slideTo(1)

  return (
    <Swiper modules={[Virtual]} virtual>
      {slidesData.map((slideData, index) => (
        <SwiperSlide key={index} virtualIndex={index}>
          {SwiperItem(slideData)}
        </SwiperSlide>
      ))}
    </Swiper>
  );
};
export default DSwiper;

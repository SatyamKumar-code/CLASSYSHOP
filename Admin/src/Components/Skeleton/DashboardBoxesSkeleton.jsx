import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/free-mode';
import { FreeMode } from 'swiper/modules';
import Skeleton from '@mui/material/Skeleton';

const DashboardBoxesSkeleton = () => {
  return (
    <Swiper
      slidesPerView={4.5}
      spaceBetween={10}
      modules={[FreeMode]}
      freeMode={true}
      className="dashboardBoxesSlider"
      breakpoints={{
        300: {
          slidesPerView: 1.5,
          spaceBetween: 10,
        },
        650: {
          slidesPerView: 2.5,
          spaceBetween: 10,
        },
        768: {
          slidesPerView: 3.5,
          spaceBetween: 10,
        },
        922: {
          slidesPerView: 4.5,
          spaceBetween: 10,
        },
      }}
    >
      {[...Array(5)].map((_, index) => (
        <SwiperSlide key={index}>
          <div className="box bg-white p-5 rounded-md border border-[rgba(0,0,0,0.08)] flex items-center gap-4 shadow-xs">
            <Skeleton variant="circular" width={40} height={40} animation="wave" />
            <div className="info min-w-[55%]">
              <Skeleton variant="text" width="80%" height={20} animation="wave" />
              <Skeleton variant="text" width="45%" height={28} animation="wave" />
            </div>
            <Skeleton variant="rounded" width={42} height={42} animation="wave" className="ml-auto" />
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

export default DashboardBoxesSkeleton;

import React, { useContext } from 'react'

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, FreeMode } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/free-mode';

import ProductItem from '../ProductItem';
import { MyContext } from '../../App';
import useSwiperVelocityTilt from '../../utils/useSwiperVelocityTilt';

const ProductsSlider = (props) => {

    const context = useContext(MyContext);
    const velocityTiltProps = useSwiperVelocityTilt(4);
  return (
    <div className='productsSlider py-0! ml-0! lg:py-2'>
        <Swiper
            spaceBetween={10}
            navigation={context?.windowWidth > 922 ? true : false}
            modules={[Navigation, FreeMode]}
            freeMode={true}
            breakpoints={{
                250: {
                    slidesPerView: 1,
                    spaceBetween: 10,
                },
                350: {
                    slidesPerView: 2,
                    spaceBetween: 10,
                },
                400: {
                    slidesPerView: 2,
                    spaceBetween: 10,
                },
                500: {
                    slidesPerView: 3,
                    spaceBetween: 10,
                },
                768: {
                    slidesPerView: 4,
                    spaceBetween: 10,
                },
                922: {
                    slidesPerView: 4,
                    spaceBetween: 10,
                },
                1025: {
                    slidesPerView: 5,    
                    spaceBetween: 10,
                },
                1222: {
                    slidesPerView: 6,
                    spaceBetween: 10,
                },
            }}
            className="mySwiper velocity-tilt-slider"
            {...velocityTiltProps}
        >
            {
                props?.data?.map((item, index) => {
                    return (
                        <SwiperSlide key={index}>
                            <ProductItem item={item} />
                        </SwiperSlide>
                    )
                })
            }
            
            
        </Swiper>
    </div>
  )
}

export default ProductsSlider;
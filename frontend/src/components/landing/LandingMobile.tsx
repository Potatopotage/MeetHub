import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Mousewheel, Autoplay } from 'swiper/modules';
// @ts-ignore
import 'swiper/css/bundle';

import Visitwebsite from './Visitwebsite';
import Servicemerit1 from './Servicemerit1';
import '../../styles/landing-page.css';
import '../../styles/animation.css';
import Servicemerit2 from './Servicemerit2';
function LandingMobile() {
    return (
        <div style={{ height: '100dvh', width: '100%', overflow: 'hidden', overflowX: 'hidden' }}>
            <Swiper
            direction={'vertical'}
            speed={800}
            touchRatio={1.2}
            threshold={10}
            resistance={true}
            resistanceRatio={0.5}
            followFinger={true}
            autoplay={{
                delay: 3000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
            }}
            pagination={{
            clickable: true,
            }}
            mousewheel={{
            enabled: true,
            forceToAxis: true,
            sensitivity: 1,
            releaseOnEdges: false,
            }}
            modules={[Pagination, Mousewheel, Autoplay]}
            className="mySwiper"
            style={{ height: '100%', width: '100%' }}
            >
                <SwiperSlide><Visitwebsite/></SwiperSlide>
                <SwiperSlide><Servicemerit1/></SwiperSlide>
                <SwiperSlide><Servicemerit2/></SwiperSlide>
                
            </Swiper>
        </div>
    );
}

export default LandingMobile;


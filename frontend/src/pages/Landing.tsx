// Import Swiper React components
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Mousewheel, Autoplay } from 'swiper/modules';

// Import Swiper styles
// @ts-ignore
import 'swiper/css/bundle';
// 슬라이드별 컴포넌트 불러오기  
import Visitwebsite from '../components/landing/Visitwebsite';
import Servicemerit1 from '../components/landing/Servicemerit1';
import '../styles/landing-page.css';
import Servicemerit2 from '../components/landing/Servicemerit2';

function Landing() {
    return (
        <div style={{ height: '100vh', width: '100%', overflow: 'hidden' }}>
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
            >
                <SwiperSlide><Visitwebsite/></SwiperSlide>
                <SwiperSlide><Servicemerit1/></SwiperSlide>
                <SwiperSlide><Servicemerit2/></SwiperSlide>
                {/* <SwiperSlide>Slide 4</SwiperSlide>
                <SwiperSlide>Slide 5</SwiperSlide>
                <SwiperSlide>Slide 6</SwiperSlide>
                <SwiperSlide>Slide 7</SwiperSlide>
                <SwiperSlide>Slide 8</SwiperSlide>
                <SwiperSlide>Slide 9</SwiperSlide> */}
            </Swiper>
        </div>
    )
}
export default Landing;
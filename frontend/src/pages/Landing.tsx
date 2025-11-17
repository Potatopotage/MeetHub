import { useState, useEffect } from 'react';
import LandingDesktop from '../components/landing/LandingDesktop';
import LandingMobile from '../components/landing/LandingMobile';

function Landing() {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    return isMobile ? <LandingMobile /> : <LandingDesktop />;
}

export default Landing;
import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import ToastContainer from './components/common/ToastContainer';

// 모든 페이지에 코드 스플리팅 적용
const Home = lazy(() => import('./pages/Home'));
const SignIn = lazy(() => import('./pages/auth/Signin'));
const SignUp = lazy(() => import('./pages/auth/Signup'));
const Meeting = lazy(() => import('./pages/Meeting'));
const UserInfo = lazy(() => import('./pages/UserInfo'));
const Report = lazy(() => import('./pages/Report'));
const Record = lazy(() => import('./pages/Record'));
const SharedReports = lazy(() => import('./pages/SharedReports'));
const Landing = lazy(() => import('./pages/Landing'));

// 로딩 컴포넌트
const LoadingFallback = () => (
  <div className='flex h-screen items-center justify-center'>
    <div className='text-center'>
      <div className='mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary-color border-r-transparent'></div>
      <p className='text-gray-600'>로딩 중...</p>
    </div>
  </div>
);

function App() {
  return (
    <>
      <BrowserRouter>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route path='/' element={<Landing />} />
            {/* 홈 라우터 */}
            <Route path='/home' element={<Home />} />
            {/* auth 관련 라우터 */}
            <Route path='/signin' element={<SignIn />} />
            <Route path='/signup' element={<SignUp />} />
            <Route path='/userinfo' element={<UserInfo />} />
            {/* meeting 페이지 라우터 */}
            <Route path='/meeting' element={<Meeting />} />
            {/* 회의 리포트 라우터 */}
            <Route path='/reports/:meetingId' element={<Report />} />
            {/* 녹화 전용 페이지 라우터 */}
            <Route path='/record' element={<Record />} />
            {/* 공유 회의 목록 라우터 */}
            <Route path='/sharedreports' element={<SharedReports />} />
          </Routes>
        </Suspense>
      </BrowserRouter>

      {/* 토스트 */}
      <ToastContainer />
    </>
  );
}

export default App;

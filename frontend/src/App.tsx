import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Home from './pages/Home';

import SignIn from './pages/auth/signin';
import SignUp from './pages/auth/signup';

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* 홈 라우터 */}
          <Route path='/' element={<Home />} />
          {/* auth 관련 라우터 */}
          <Route path='/signin' element={<SignIn />} />
          <Route path='/signup' element={<SignUp />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;

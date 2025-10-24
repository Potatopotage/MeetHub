import { Link } from 'react-router-dom';

import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const SignIn = () => {
  return (
    <main className='grid min-h-screen w-screen place-items-center bg-gray-200 px-4'>
      <section className='border-meethub-blue m-6 w-full max-w-xl rounded-2xl border bg-white p-8'>
        <header className='mb-8 text-center'>
          <h1 className='text-meethub-blue text-5xl font-extrabold italic tracking-tight'>
            MeetHub
          </h1>
        </header>

        <div className='space-y-5 p-7'>
          <Input
            label='이메일'
            placeholder='이메일을 입력해주세요'
            type='email'
          />
          <Input
            label='비밀번호'
            placeholder='비밀번호를 입력해주세요'
            type='password'
          />
          <div className='pt-2'>
            <Button>로그인</Button>
          </div>

          <p className='text-center text-sm text-gray-500'>
            <Link to='/signup' className='hover:underline'>
              회원가입
            </Link>
            <span className='mx-1'>/</span>
            비밀번호 찾기
          </p>

          <div className='pt-2'>
            <button className='mx-auto block h-11 w-11 rounded-full border border-gray-500 bg-white shadow-sm transition-colors hover:bg-gray-50'>
              <span className='sr-only'>Google로 로그인</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default SignIn;

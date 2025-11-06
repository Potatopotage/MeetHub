import { Link } from 'react-router-dom';

import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

import { useSignIn } from '../../hooks/auth/useSignIn';

const SignIn = () => {
  const {
    formData,
    errors,
    isLoading,
    handleInputChange,
    handleSignIn,
    isFormValid,
  } = useSignIn();

  return (
    <main className='grid min-h-screen w-full max-w-[100vw] place-items-center overflow-x-hidden overflow-y-hidden bg-gray-200 px-4'>
      <section className='mx-4 my-0 w-full max-w-lg overflow-hidden rounded-2xl border border-meethub-blue bg-white p-6'>
        <header className='mb-8 text-center'>
          <h1 className='text-4xl font-extrabold italic tracking-tight text-meethub-blue'>
            MeetHub
          </h1>
        </header>

        <form
          className='space-y-4 p-5'
          onSubmit={(e) => {
            e.preventDefault();
            handleSignIn();
          }}
        >
          <Input
            label='이메일'
            placeholder='이메일을 입력해주세요'
            type='email'
            value={formData.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            error={errors.email}
            required
          />
          <Input
            label='비밀번호'
            placeholder='비밀번호를 입력해주세요'
            type='password'
            value={formData.password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            error={errors.password}
            required
          />
          <div className='pt-4'>
            <Button
              onClick={handleSignIn}
              disabled={!isFormValid() || isLoading}
            >
              로그인
            </Button>
          </div>

          <p className='text-center text-sm text-gray-500'>
            <Link to='/signup' className='hover:underline'>
              회원가입
            </Link>
          </p>

          {/* <div className='pt-2'>
            <button className='mx-auto block flex h-11 w-11 items-center justify-center rounded-full border border-gray-500 bg-white shadow-sm transition-colors hover:bg-gray-50'>
              <span className='sr-only'>Google로 로그인</span>
              <svg
                xmlns='http://www.w3.org/2000/svg'
                width='20'
                height='20'
                viewBox='0 0 48 48'
              >
                <path
                  fill='#FFC107'
                  d='M43.611 20.083H42V20H24v8h11.322C33.76 32.042 29.369 35 24 35c-6.075 0-11-4.925-11-11s4.925-11 11-11c2.653 0 5.077.976 6.938 2.582l6.045-6.045C33.27 6.337 28.88 4 24 4 12.954 4 4 12.954 4 24s8.954 20 20 20c11.046 0 20-8.954 20-20 0-1.34-.138-2.651-.389-3.917z'
                ></path>
                <path
                  fill='#FF3D00'
                  d='M6.306 14.691l6.571 4.819C14.145 16.093 18.727 13 24 13c2.653 0 5.077.976 6.938 2.582l6.045-6.045C33.27 6.337 28.88 4 24 4 16.318 4 9.656 8.531 6.306 14.691z'
                ></path>
                <path
                  fill='#4CAF50'
                  d='M24 44c4.737 0 9.055-1.62 12.438-4.348l-5.781-4.89C28.369 35.613 26.261 36 24 36c-5.354 0-9.748-3.525-11.341-8.307l-6.57 5.061C9.622 40.367 16.296 44 24 44z'
                ></path>
                <path
                  fill='#1976D2'
                  d='M43.611 20.083H42V20H24v8h11.322c-1.004 2.728-3.038 5.033-5.665 6.454l.001-.001 5.781 4.89C35.186 40.869 39 37 41.5 32.5c1.468-2.708 2.111-5.933 2.111-9.417 0-1.34-.138-2.651-.389-3.917z'
                ></path>
              </svg>
            </button>
          </div> */}
        </form>
      </section>
    </main>
  );
};

export default SignIn;

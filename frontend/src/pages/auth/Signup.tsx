import { useState } from 'react';
import { Link } from 'react-router-dom';

import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

import { useSignUp } from '../../hooks/auth/useSignUp';

const SignUp = () => {
  const {
    handleSignUp,
    errors,
    handleInputChange,
    formData,
    handleEmailDuplicateCheck,
    emailCheckState,
    emailCheckDone,
    isFormValid,
  } = useSignUp();
  const [isPrivacyAgreed, setIsPrivacyAgreed] = useState(false);

  return (
    <main className='grid min-h-screen w-full max-w-[100vw] place-items-center overflow-x-hidden overflow-y-hidden bg-base-background px-4'>
      <section className='mx-4 my-0 w-full max-w-lg overflow-hidden rounded-2xl bg-base-card p-6 shadow-2xl shadow-[0_35px_60px_rgba(30,106,245,0.35)]'>
        <header className='mb-8 text-center'>
          <h1 className='font-montserrat text-4xl font-bold tracking-tight text-primary-color'>
            MeetHub
          </h1>
        </header>

        <form
          className='space-y-4 p-5'
          onSubmit={(e) => {
            e.preventDefault();
            handleSignUp();
          }}
        >
          <div>
            <div className='flex items-stretch gap-3'>
              <Input
                id='signup-email'
                label='이메일'
                placeholder='이메일을 입력하세요'
                type='email'
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                error={errors.email}
                required
                rightElement={
                  <button
                    type='button'
                    className='h-8 shrink-0 rounded-md border border-gray-500 bg-white px-3 text-sm text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50'
                    onClick={handleEmailDuplicateCheck}
                    disabled={!formData.email || !!errors.email}
                  >
                    중복확인
                  </button>
                }
              />
            </div>
            {emailCheckDone && emailCheckState && (
              <p className='mt-1 text-sm text-green-600'>
                사용가능한 이메일입니다.
              </p>
            )}
            {emailCheckDone && !emailCheckState && (
              <p className='mt-1 text-sm text-red-600'>
                사용 중인 이메일입니다.
              </p>
            )}
          </div>

          <Input
            label='이름'
            placeholder='이름을 입력해주세요'
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            required
          />

          <Input
            label='비밀번호'
            placeholder='비밀번호를 입력하세요'
            type='password'
            value={formData.password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            error={errors.password}
            required
          />

          <Input
            label='비밀번호 확인'
            placeholder='비밀번호를 다시 입력해주세요'
            type='password'
            value={formData.confirmPassword}
            onChange={(e) =>
              handleInputChange('confirmPassword', e.target.value)
            }
            error={errors.confirmPassword}
            required
          />

          <label className='flex items-center gap-2 text-sm text-gray-700'>
            <input
              type='checkbox'
              checked={isPrivacyAgreed}
              onChange={(e) => setIsPrivacyAgreed(e.target.checked)}
              className='h-4 w-4 accent-black'
            />
            <span>개인정보 활용 동의</span>
          </label>

          <Button disabled={!isFormValid() || !isPrivacyAgreed}>
            회원가입
          </Button>
          <p className='text-center text-sm text-gray-500'>
            계정이 있으신가요?{' '}
            <Link to='/signin' className='hover:underline'>
              로그인
            </Link>
          </p>
          {/* 
          <div className='pt-2'>
            <button className='mx-auto block flex h-11 w-11 items-center justify-center rounded-full border border-gray-500 bg-white shadow-sm transition-colors hover:bg-gray-50'>
              <span className='sr-only'>Google로 가입</span>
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

export default SignUp;

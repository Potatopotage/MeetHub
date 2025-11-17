import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

import { useSignIn } from '../../hooks/auth/useSignIn';
import '../../styles/animation.css';

const SignIn = () => {
  const {
    formData,
    errors,
    isLoading,
    handleInputChange,
    handleSignIn,
    isFormValid,
  } = useSignIn();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // 컴포넌트가 마운트될 때마다 애니메이션을 재생하기 위해
    // 약간의 지연을 두고 visible 클래스를 추가
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 10);

    return () => {
      clearTimeout(timer);
      setIsVisible(false);
    };
  }, []);

  return (
    <main className='grid min-h-screen w-full max-w-[100vw] place-items-center overflow-x-hidden overflow-y-hidden bg-base-background px-4'>
      <section className={`fade-in-up mx-4 my-0 w-full max-w-lg overflow-hidden rounded-2xl bg-base-card p-6 shadow-[0_35px_60px_rgba(30,106,245,0.35)] ${isVisible ? 'visible' : ''}`}>
        <header className='mb-8 text-center'>
          <h1 className='font-montserrat text-4xl font-bold tracking-tight text-primary-color'>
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
            <Button type='submit' disabled={!isFormValid() || isLoading}>
              로그인
            </Button>
          </div>

          <p className='text-center text-sm text-gray-500'>
            <Link to='/signup' className='hover:underline'>
              회원가입
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
};

export default SignIn;

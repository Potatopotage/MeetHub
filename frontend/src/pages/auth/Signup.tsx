import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

import { useSignUp } from '../../hooks/auth/useSignUp';
import { useEmailVerification } from '../../hooks/auth/useEmailVerification';
import '../../styles/animation.css';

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
  const {
    handleSendVerificationCode,
    handleVerifyCode,
    isSending,
    isVerifying,
    isVerified,
    resetVerification,
  } = useEmailVerification();
  const [isPrivacyAgreed, setIsPrivacyAgreed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [isCodeSent, setIsCodeSent] = useState(false);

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

  const renderEmailActionButton = () => {
    // 1. 인증 완료 시: (읽기 전용 상태와 체크마크)
    if (isVerified) {
      return (
        <button
          type='button'
          className='h-10 shrink-0 rounded-md bg-green-500 px-3 text-sm text-white disabled:opacity-50'
          disabled
        >
          ✓ 인증 완료
        </button>
      );
    }

    // 2. 중복 확인 성공 시: (인증번호 전송 버튼)
    if (emailCheckDone && emailCheckState) {
      return (
        <button
          type='button'
          className='h-10 shrink-0 rounded-md bg-primary-color px-3 text-sm text-white transition-colors hover:bg-primary-color-hover disabled:opacity-50'
          onClick={async () => {
            await handleSendVerificationCode(formData.email);
            setIsCodeSent(true);
          }}
          disabled={isSending}
        >
          {isSending ? '전송 중...' : '인증번호 전송'}
        </button>
      );
    }

    // 3. 기본 상태: (중복확인 버튼)
    return (
      <button
        type='button'
        className='h-10 shrink-0 rounded-md bg-primary-color px-3 text-sm text-white transition-colors hover:bg-primary-color-hover disabled:opacity-50'
        onClick={handleEmailDuplicateCheck}
        disabled={!formData.email || !!errors.email}
      >
        {emailCheckDone && emailCheckState ? '✓' : '중복확인'}
      </button>
    );
  };

  return (
    <main className='grid min-h-screen w-full max-w-[100vw] place-items-center overflow-x-hidden overflow-y-hidden bg-base-background px-4'>
      <section
        className={`fade-in-up mx-4 my-0 w-full max-w-lg overflow-hidden rounded-2xl bg-base-card p-6 shadow-2xl shadow-[0_35px_60px_rgba(30,106,245,0.35)] ${isVisible ? 'visible' : ''}`}
      >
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
            <label
              htmlFor='signup-email'
              className='mb-2 block text-sm font-bold text-gray-700'
            >
              이메일
              <span className='ml-1 text-red-500' aria-hidden='true'>
                *
              </span>
            </label>
            <div className='flex gap-3'>
              <div className='flex-1'>
                <Input
                  id='signup-email'
                  placeholder='이메일을 입력하세요'
                  type='email'
                  value={formData.email}
                  onChange={(e) => {
                    handleInputChange('email', e.target.value);
                    // 이메일 변경 시 인증 상태 초기화
                    if (isCodeSent || isVerified) {
                      setIsCodeSent(false);
                      setVerificationCode('');
                      resetVerification();
                    }
                  }}
                  error={errors.email}
                  required
                  rightElement={renderEmailActionButton()}
                />
              </div>
              {/* {emailCheckDone && emailCheckState && (
                <div className='flex items-end'>
                  <button
                    type='button'
                    className='border-primary-color-dark h-[50px] shrink-0 rounded-md border bg-primary-color px-3 text-sm text-white transition-colors hover:bg-primary-color-hover disabled:opacity-50'
                    onClick={async () => {
                      await handleSendVerificationCode(formData.email);
                      setIsCodeSent(true);
                    }}
                    disabled={isSending || isVerified}
                  >
                    {isSending ? '전송 중...' : '인증번호 전송'}
                  </button>
                </div>
              )} */}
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
            {isCodeSent && (
              <div className='mt-4'>
                <div className='flex items-stretch gap-3'>
                  <Input
                    id='verification-code'
                    label='인증번호'
                    placeholder='인증번호 6자리를 입력하세요'
                    type='text'
                    value={verificationCode}
                    onChange={(e) => {
                      const value = e.target.value
                        .replace(/\D/g, '')
                        .slice(0, 6);
                      setVerificationCode(value);
                    }}
                    required
                    rightElement={
                      <button
                        type='button'
                        className='h-10 shrink-0 rounded-md bg-primary-color px-3 text-sm text-white transition-colors hover:bg-primary-color-hover disabled:opacity-50'
                        onClick={async () => {
                          await handleVerifyCode(
                            formData.email,
                            verificationCode
                          );
                        }}
                        disabled={
                          verificationCode.length !== 6 ||
                          isVerifying ||
                          isVerified
                        }
                      >
                        {isVerifying
                          ? '확인 중...'
                          : isVerified
                            ? '✓'
                            : '인증 확인'}
                      </button>
                    }
                  />
                </div>
                {isVerified && (
                  <p className='mt-1 text-sm text-green-600'>
                    이메일 인증이 완료되었습니다.
                  </p>
                )}
              </div>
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

          <Button
            type='submit'
            disabled={!isFormValid(isVerified) || !isPrivacyAgreed}
          >
            회원가입
          </Button>
          <p className='text-center text-sm text-gray-500'>
            계정이 있으신가요?{' '}
            <Link to='/signin' className='hover:underline'>
              로그인
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
};

export default SignUp;

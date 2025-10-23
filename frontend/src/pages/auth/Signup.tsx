import { useEffect } from 'react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const SignUp = () => {
  // 페이지 진입 시 body에 백그라운드 색상 적용, 이탈 시 해제
  useEffect(() => {
    document.body.classList.add('bg-gray-100');
    return () => {
      document.body.classList.remove('bg-gray-100');
    };
  }, []);

  return (
    <main className='grid min-h-screen w-screen place-items-center px-4'>
      <section className='m-6 w-full max-w-xl rounded-2xl border-2 border-gray-400 bg-white p-8'>
        <header className='mb-8 text-center'>
          <h1 className='text-5xl font-light tracking-tight'>MeetHub</h1>
        </header>

        <div className='space-y-5'>
          <div>
            <Input
              label='이메일'
              placeholder='이메일을 입력해주세요'
              type='email'
            />
            <div className='mt-2 flex justify-end'>
              <button className='rounded-md border border-gray-300 px-3 py-1 text-sm text-gray-700 transition-colors hover:bg-gray-50'>
                중복확인
              </button>
            </div>
          </div>

          <Input label='이름' placeholder='이름을 입력해주세요' />
          <Input
            label='비밀번호'
            placeholder='비밀번호를 입력하세요'
            type='password'
          />
          <Input
            label='비밀번호 확인'
            placeholder='비밀번호를 다시 입력해주세요'
            type='password'
          />

          <label className='flex items-center gap-2 text-sm text-gray-700'>
            <input type='checkbox' className='h-4 w-4 accent-black' />
            <span>개인정보 활용 동의</span>
          </label>

          <Button>회원가입</Button>

          <div className='pt-2'>
            <button className='mx-auto block h-11 w-11 rounded-full border border-gray-300 bg-white shadow-sm transition-colors hover:bg-gray-50'>
              {/* 구글 아이콘 자리 */}
              <span className='sr-only'>Google로 가입</span>
              <svg viewBox='0 0 24 24' className='mx-auto h-5 w-5'>
                <path
                  fill='#EA4335'
                  d='M12 10.2v3.6h5.1c-.2 1.2-1.5 3.6-5.1 3.6-3.1 0-5.7-2.6-5.7-5.8s2.6-5.8 5.7-5.8c1.8 0 3 .8 3.7 1.5l2.5-2.4C16.9 3 14.7 2 12 2 6.9 2 2.8 6.1 2.8 11.2S6.9 20.4 12 20.4c6.3 0 8.7-4.4 8.7-6.7 0-.5 0-.8-.1-1.2H12z'
                />
              </svg>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default SignUp;

import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const SignUp = () => {
  return (
    <main className='grid min-h-screen w-screen place-items-center bg-gray-200 px-4'>
      <section className='border-meethub-blue m-6 w-full max-w-xl rounded-2xl border bg-white p-8'>
        <header className='mb-8 text-center'>
          <h1 className='text-meethub-blue text-5xl font-extrabold italic tracking-tight'>
            MeetHub
          </h1>
        </header>

        <div className='space-y-5 p-7'>
          <div>
            <label
              htmlFor='signup-email'
              className='mb-2 block text-sm font-bold text-gray-700'
            >
              이메일
            </label>
            <div className='flex items-stretch gap-3'>
              <Input
                id='signup-email'
                placeholder='이메일을 입력해주세요'
                type='email'
              />
              <button className='flex shrink-0 items-center justify-center self-stretch rounded-md border border-gray-500 px-4 text-sm text-gray-700 transition-colors hover:bg-gray-50'>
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
            <button className='mx-auto block h-11 w-11 rounded-full border border-gray-500 bg-white shadow-sm transition-colors hover:bg-gray-50'>
              {/* 구글 아이콘 자리 */}
              <span className='sr-only'>Google로 가입</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default SignUp;

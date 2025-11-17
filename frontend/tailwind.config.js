/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // 1. 폰트 설정
      fontFamily: {
        sans: ['Pretendard', 'sans-serif'],
        montserrat: ['Montserrat', 'sans-serif'],
      },
      // 2. 색상 설정
      colors: {
        // className 등에서 활용할 tailwind 색깔 커스텀
        // 예시: 'our-green': '#8ECC2C',
        //메인 컬러
        'primary-color': '#337EFE',
        'primary-color-hover': '#1E6AF5',
        'secondary-color': '#9B51E0',

        //배경 컬러
        'base-background': '#F5F7FF',
        'base-surface': '#EEF2FF',
        'base-card': '#FDFDFD',

        // dark
        'dark-background': '#1E1B4B',
        'dark-background-hover': '#181540',
        'dark-surface': '#3B3B6B',

        // 텍스트 컬러
        'text-primary': '#4F46E5',
        'text-secondary': '#818CF8',
        'text-base-card': '#FDFDFD',
        'text-main': '#1E1B4B',
        'text-sub': '#FDFDFD',

        // 시스템 컬러
        'system-danger': '#DC2626',
        'system-danger-hover': '#991B1B',
        'system-warning': '#FFD147',
      },
    },
  },
  plugins: [],
};

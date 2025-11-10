/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // className 등에서 활용할 tailwind 색깔 커스텀
        // 예시: 'our-green': '#8ECC2C',
        'meethub-blue': '#14299F',
        //메인 컬러  
        'primary-color': '#0024B6',
        'secondary-color': '#377DF6',
        'secondary-color-light': '#D6EBFE',
        'base-color1': '#FAFAFA',
        // 회색
        'base-color2': '#1F2937',
        // 퍼런색
        'base-color2-light': '#171545',
        'base-color2-dark': '#100E31',

        // 텍스트 컬러 
        'main-text-color': '#171545',
        'primary-text-color': '#0024B6',
        'secondary-text-color': '#377DF6',
      },
    },
  },
  plugins: [],
};

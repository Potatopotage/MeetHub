import { datadogRum } from '@datadog/browser-rum';
import { reactPlugin } from '@datadog/browser-rum-react';

// 환경별 설정
const appEnv =
  import.meta.env.MODE === 'production'
    ? 'prod'
    : import.meta.env.MODE || 'local';
const isProd = appEnv === 'prod' || appEnv === 'production';

datadogRum.init({
  applicationId: import.meta.env.VITE_DD_APPLICATION_ID,
  clientToken: import.meta.env.VITE_DD_CLIENT_TOKEN,
  site: import.meta.env.VITE_DD_SITE,
  service: import.meta.env.VITE_DD_SERVICE,
  env: appEnv,
  version: import.meta.env.VITE_APP_VERSION || '1.0.0',
  // 운영 환경에서는 샘플링 비율 낮춤 (비용 절감)
  sessionSampleRate: isProd ? 10 : 100,
  sessionReplaySampleRate: isProd ? 5 : 20,
  defaultPrivacyLevel: 'mask-user-input',
  trackResources: true,
  trackLongTasks: true,
  trackUserInteractions: true,
  plugins: [reactPlugin({ router: true })],
});

// 디버깅: RUM 초기화 확인
console.log('Datadog RUM initialized:', datadogRum.getInitConfiguration());

// 초기 뷰 수동 시작 (React Router v7 호환성)
if (typeof window !== 'undefined') {
  // DOM이 준비되면 초기 뷰 시작
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      datadogRum.startView(window.location.pathname);
      console.log('Datadog RUM: Initial view started');
    });
  } else {
    datadogRum.startView(window.location.pathname);
    console.log('Datadog RUM: Initial view started');
  }

  // 라우트 변경 감지 (React Router v7 대비)
  let lastPath = window.location.pathname;
  const checkRouteChange = () => {
    if (window.location.pathname !== lastPath) {
      lastPath = window.location.pathname;
      datadogRum.startView(lastPath);
      console.log('Datadog RUM: View changed to', lastPath);
    }
  };

  // History API 변경 감지
  const originalPushState = history.pushState;
  const originalReplaceState = history.replaceState;

  history.pushState = function (...args) {
    originalPushState.apply(history, args);
    setTimeout(checkRouteChange, 0);
  };

  history.replaceState = function (...args) {
    originalReplaceState.apply(history, args);
    setTimeout(checkRouteChange, 0);
  };

  // popstate 이벤트 감지
  window.addEventListener('popstate', checkRouteChange);
}

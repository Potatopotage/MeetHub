import './rum';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { addReactError } from '@datadog/browser-rum-react';

// Error 타입으로 변환하는 헬퍼 함수
const toError = (error: unknown): Error => {
  if (error instanceof Error) {
    return error;
  }
  return new Error(String(error));
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container, {
    onUncaughtError: (error, errorInfo) => {
      // Report uncaught errors to Datadog
      addReactError(toError(error), errorInfo);
      console.error('Uncaught error:', error, errorInfo);
    },
    onCaughtError: (error, errorInfo) => {
      // Report caught errors to Datadog
      addReactError(toError(error), errorInfo);
      console.error('Caught error:', error, errorInfo);
    },
    onRecoverableError: (error, errorInfo) => {
      // Report recoverable errors to Datadog
      addReactError(toError(error), errorInfo);
      console.warn('Recoverable error:', error, errorInfo);
    },
  });

  root.render(
    // <StrictMode>
    <App />
    // </StrictMode>,
  );
}

interface ImportMetaEnv {
  readonly VITE_SERVER_URL: string;
  // Datadog RUM 환경 변수
  readonly VITE_DD_APPLICATION_ID: string;
  readonly VITE_DD_CLIENT_TOKEN: string;
  readonly VITE_DD_SITE: string;
  readonly VITE_DD_SERVICE: string;
  readonly VITE_APP_VERSION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

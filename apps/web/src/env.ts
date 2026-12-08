/** Variáveis lidas apenas no servidor. Nunca expor credenciais ao navegador. */
export const serverEnv = {
  appEnv: process.env.APP_ENV ?? 'development',
  dataSource: (process.env.DATA_SOURCE ?? 'mock') as 'mock' | 'hits-files' | 'hits-api',
};

export const usingSimulatedData = serverEnv.dataSource === 'mock';

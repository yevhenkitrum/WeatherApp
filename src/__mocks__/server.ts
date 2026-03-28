import { setupServer } from 'msw/node';

// Handlers are added per test suite via server.use(...)
export const server = setupServer();

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    setupFiles: ['dotenv/config'],
    fileParallelism: false,
    coverage: {
      exclude: [
        'config/config.js',
        'src/Commons/exceptions/AuthenticationError.ts',
        'src/Commons/exceptions/AuthorizationError.ts',
        'src/Commons/exceptions/ClientError.ts',
        'src/Commons/exceptions/InvariantError.ts',
        'src/Commons/exceptions/NotFoundError.ts',
        'src/Commons/exceptions/DomainErrorTranslator.ts',
        'src/Infrastructures/logging/WinstonLogging.ts',
      ],
    },
  },
});

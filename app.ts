import 'dotenv/config';
import { server } from './src/Infrastructures/http/server.js';
import { createContainer } from './src/Infrastructures/container.js';
import { config } from './src/Commons/config/index.js';
import { logger } from './src/Infrastructures/logging/WinstonLogging.js';

const start = async (): Promise<void> => {
  const container = createContainer();
  const app = await server(container);
  const { host, port } = config.app;

  app.listen(port, host, () => {
    logger.info(`server start at http://${host}:${port}`);
    logger.info(`NODE_ENV: ${process.env.NODE_ENV}`);
    logger.debug('ini debug log');
  });
};

void start();

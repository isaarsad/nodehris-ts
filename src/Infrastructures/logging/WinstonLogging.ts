import { createLogger, format, transports, Logger as WinstonInstance } from 'winston';
import { ILogger } from '../../Commons/logger/ILogger.js';

export class WinstonLogger implements ILogger {
  private logger: WinstonInstance;

  constructor() {
    this.logger = createLogger({
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
      format: format.combine(
        format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        format.errors({ stack: true }),
        format.json(),
        format.colorize(),
        format.simple(),
      ),
      transports: [new transports.Console()],
    });
  }

  info(message: string, meta?: unknown): void {
    this.logger.info(message, meta);
  }

  error(message: string, meta?: unknown): void {
    this.logger.error(message, meta);
  }

  warn(message: string, meta?: unknown): void {
    this.logger.warn(message, meta);
  }

  debug(message: string, meta?: unknown): void {
    this.logger.debug(message, meta);
  }
}

export const logger: ILogger = new WinstonLogger();

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { FilteredLogger } from './common/logging/filtered-logger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: new FilteredLogger(),
    abortOnError: false, // surface the real initialization error instead of native abort
  });
  app.useGlobalFilters(new HttpExceptionFilter());

  const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    // Allow custom API key header for admin endpoints
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'],
    credentials: true, // Allow cookies and authorization headers
  });

  const primaryPort = Number(process.env.PORT ?? 3000);
  let listeningPort = primaryPort;
  try {
    await app.listen(primaryPort);
  } catch (err: any) {
    if (err?.code === 'EADDRINUSE') {
      const fallbackPort = primaryPort === 3000 ? 3001 : primaryPort + 1;
      listeningPort = fallbackPort;
      await app.listen(fallbackPort);
    } else {
      throw err;
    }
  }

  // After app starts, print DB connection info in a single, tidy line
  try {
    const ds = app.get(DataSource);
    if (ds?.isInitialized) {
      const opts: any = ds.options as any;
      let host = '';
      let port: string | number = '';
      let database = '';
      let username = '';
      if (opts.url) {
        const u = new URL(opts.url);
        host = u.hostname;
        port = u.port;
        database = (u.pathname || '').replace(/^\//, '');
        username = u.username;
      } else {
        host = opts.host || '';
        port = opts.port || '';
        database = opts.database || '';
        username = opts.username || '';
      }
      const where = host ? `${host}${port ? `:${port}` : ''}` : 'local-socket';
      Logger.log(
        `Connected to ${opts.type} database "${database}" at ${where} as ${username || 'n/a'}. Listening on :${listeningPort}`,
        'TypeORM',
      );
    }
  } catch (_) {
    // best-effort logging only
  }
}
bootstrap();

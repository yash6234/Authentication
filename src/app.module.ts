import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource, DataSourceOptions } from 'typeorm';
// Root app module; feature modules are imported below.
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { RolesModule } from './modules/roles/roles.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { AccountsModule } from './modules/accounts/accounts.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const loggingEnv = (config.get<string>('TYPEORM_LOGGING') || '').trim();
        const logging: boolean | 'all' | any[] = (() => {
          if (!loggingEnv) return false;
          const v = loggingEnv.toLowerCase();
          if (v === 'true' || v === 'all') return 'all';
          if (v === 'false') return false;
          return v
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        })();
        const databaseUrl = config.get<string>('DATABASE_URL');
        if (databaseUrl) {
          return {
            type: 'postgres',
            url: databaseUrl,
            autoLoadEntities: true,
            synchronize: true,
            logging,
            logger: 'advanced-console',
          };
        }
        return {
          type: 'postgres',
          host: config.get<string>('POSTGRES_HOST', 'localhost'),
          port: parseInt(config.get<string>('POSTGRES_PORT', '5432'), 10),
          username: config.get<string>('POSTGRES_USER', 'postgres'),
          password: config.get<string>('POSTGRES_PASSWORD', 'postgres'),
          database: config.get<string>('POSTGRES_DB', 'postgres'),
          autoLoadEntities: true,
          synchronize: true,
          logging,
          logger: 'advanced-console',
        };
      },
      dataSourceFactory: async (options: DataSourceOptions) =>
        new DataSource(options).initialize(),
    }),
    UsersModule,
    AuthModule,
    RolesModule,
    ProjectsModule,
    AccountsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}

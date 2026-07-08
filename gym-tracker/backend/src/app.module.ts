import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { configSchema } from './config/config.schema';
import { PrismaModule } from './common/prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ExercisesModule } from './modules/exercises/exercises.module';
import { RoutinesModule } from './modules/routines/routines.module';
import { WorkoutsModule } from './modules/workouts/workouts.module';
import { ProgressModule } from './modules/progress/progress.module';
import { NutritionModule } from './modules/nutrition/nutrition.module';
import { AiTrainerModule } from './modules/ai-trainer/ai-trainer.module';
import { GoalsModule } from './modules/goals/goals.module';
import { GamificationModule } from './modules/gamification/gamification.module';
import { SyncModule } from './modules/sync/sync.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema: configSchema }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),
    PrismaModule,
    AuthModule,
    UsersModule,
    ExercisesModule,
    RoutinesModule,
    WorkoutsModule,
    ProgressModule,
    NutritionModule,
    AiTrainerModule,
    GoalsModule,
    GamificationModule,
    SyncModule,
    NotificationsModule,
  ],
  providers: [
    // Auth por defecto en TODA la API; endpoints públicos usan @Public()
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}

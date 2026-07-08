import { Body, Controller, Get, Injectable, Module, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  metrics(userId: string, from?: Date, to?: Date) {
    return this.prisma.bodyMetric.findMany({
      where: { userId, deletedAt: null, measuredAt: { gte: from, lte: to } },
      orderBy: { measuredAt: 'asc' },
    });
  }

  addMetric(userId: string, dto: Record<string, unknown>) {
    return this.prisma.bodyMetric.create({
      data: { id: (dto.id as string) ?? randomUUID(), userId, ...dto } as never,
    });
  }

  /** Dashboard: lee exclusivamente de agregados pre-calculados (user_stats_daily) — nunca agrega set_logs en caliente. */
  async dashboard(userId: string) {
    const since = new Date();
    since.setDate(since.getDate() - 7);

    const [gamification, weekStats, lastWeight, goals, activeSession] = await Promise.all([
      this.prisma.gamificationState.findUnique({ where: { userId } }),
      this.prisma.userStatsDaily.aggregate({
        where: { userId, date: { gte: since } },
        _sum: { totalVolumeKg: true, workoutSeconds: true, sessionsCount: true, caloriesEstimated: true },
      }),
      this.prisma.bodyMetric.findFirst({
        where: { userId, weightKg: { not: null }, deletedAt: null },
        orderBy: { measuredAt: 'desc' },
      }),
      this.prisma.goal.findMany({ where: { userId, completedAt: null, deletedAt: null }, take: 3 }),
      this.prisma.workoutSession.findFirst({ where: { userId, status: 'ACTIVE' } }),
    ]);

    return {
      streak: gamification?.currentStreak ?? 0,
      level: gamification?.level ?? 1,
      xp: gamification?.xp ?? 0,
      weeklyVolumeKg: Number(weekStats._sum.totalVolumeKg ?? 0),
      weeklySeconds: weekStats._sum.workoutSeconds ?? 0,
      weeklySessions: weekStats._sum.sessionsCount ?? 0,
      bodyWeightKg: lastWeight?.weightKg ? Number(lastWeight.weightKg) : null,
      pendingGoals: goals,
      activeSession,
    };
  }
}

@ApiTags('progress')
@ApiBearerAuth()
@Controller()
export class ProgressController {
  constructor(private readonly progress: ProgressService) {}

  @Get('metrics')
  metrics(
    @Req() req: { user: { id: string } },
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.progress.metrics(
      req.user.id,
      from ? new Date(from) : undefined,
      to ? new Date(to) : undefined,
    );
  }

  @Post('metrics')
  addMetric(@Req() req: { user: { id: string } }, @Body() dto: Record<string, unknown>) {
    return this.progress.addMetric(req.user.id, dto);
  }

  @Get('stats/dashboard')
  dashboard(@Req() req: { user: { id: string } }) {
    return this.progress.dashboard(req.user.id);
  }
}

@Module({ controllers: [ProgressController], providers: [ProgressService] })
export class ProgressModule {}

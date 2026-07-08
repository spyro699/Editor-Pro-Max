import { Controller, Get, Injectable, Module, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../common/prisma/prisma.service';

/** XP necesaria para pasar del nivel n al n+1 (curva suave, techo alcanzable). */
export function xpForLevel(level: number): number {
  return 100 + (level - 1) * 50;
}

/**
 * Calcula la racha nueva tras entrenar en `workoutDate`.
 * Reglas: mismo día no suma; día siguiente suma; hueco de 1 día consume un
 * "protector de racha" si hay disponible; más hueco reinicia a 1.
 */
export function nextStreak(
  current: number,
  lastWorkoutDate: Date | null,
  workoutDate: Date,
  freezes: number,
): { streak: number; freezesLeft: number } {
  if (!lastWorkoutDate) return { streak: 1, freezesLeft: freezes };
  const dayMs = 86_400_000;
  const gap = Math.round(
    (startOfDay(workoutDate).getTime() - startOfDay(lastWorkoutDate).getTime()) / dayMs,
  );
  if (gap <= 0) return { streak: current, freezesLeft: freezes };
  if (gap === 1) return { streak: current + 1, freezesLeft: freezes };
  if (gap === 2 && freezes > 0) return { streak: current + 1, freezesLeft: freezes - 1 };
  return { streak: 1, freezesLeft: freezes };
}

function startOfDay(d: Date): Date {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c;
}

@Injectable()
export class GamificationService {
  constructor(private readonly prisma: PrismaService) {}

  async state(userId: string) {
    const s = await this.prisma.gamificationState.findUniqueOrThrow({ where: { userId } });
    return { ...s, xpForNextLevel: xpForLevel(s.level) };
  }

  async achievements(userId: string) {
    const [catalog, unlocked] = await Promise.all([
      this.prisma.achievement.findMany(),
      this.prisma.userAchievement.findMany({ where: { userId } }),
    ]);
    const byId = new Map(unlocked.map((u) => [u.achievementId, u.unlockedAt]));
    return catalog.map((a) => ({ ...a, unlockedAt: byId.get(a.id) ?? null }));
  }
}

@ApiTags('gamification')
@ApiBearerAuth()
@Controller()
export class GamificationController {
  constructor(private readonly gamification: GamificationService) {}

  @Get('gamification/state')
  state(@Req() req: { user: { id: string } }) {
    return this.gamification.state(req.user.id);
  }

  @Get('achievements')
  achievements(@Req() req: { user: { id: string } }) {
    return this.gamification.achievements(req.user.id);
  }
}

@Module({ controllers: [GamificationController], providers: [GamificationService] })
export class GamificationModule {}

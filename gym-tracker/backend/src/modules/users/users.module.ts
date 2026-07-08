import { Body, Controller, Delete, Get, HttpCode, Injectable, Module, Patch, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  me(userId: string) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, email: true, entitlement: true, profile: true, gamification: true },
    });
  }

  updateProfile(userId: string, dto: Record<string, unknown>) {
    const allowed = [
      'displayName', 'birthDate', 'sex', 'heightCm', 'experience', 'primaryGoal',
      'injuries', 'gymName', 'availableEquipment', 'weeklyDays', 'preferredUnit', 'locale',
    ];
    const data = Object.fromEntries(Object.entries(dto).filter(([k]) => allowed.includes(k)));
    return this.prisma.userProfile.update({ where: { userId }, data });
  }

  /** RGPD: soft-delete inmediato; un worker purga datos y media S3 tras el periodo de gracia. */
  async requestDeletion(userId: string) {
    await this.prisma.user.update({ where: { id: userId }, data: { deletedAt: new Date() } });
    // TODO(worker): encolar purga completa (BD + S3) tras 30 días de gracia.
  }
}

@ApiTags('profile')
@ApiBearerAuth()
@Controller('me')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  me(@Req() req: { user: { id: string } }) {
    return this.users.me(req.user.id);
  }

  @Patch()
  update(@Req() req: { user: { id: string } }, @Body() dto: Record<string, unknown>) {
    return this.users.updateProfile(req.user.id, dto);
  }

  @Delete()
  @HttpCode(202)
  remove(@Req() req: { user: { id: string } }) {
    return this.users.requestDeletion(req.user.id);
  }
}

@Module({ controllers: [UsersController], providers: [UsersService] })
export class UsersModule {}

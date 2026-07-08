import { Body, Controller, Get, Injectable, Module, Param, ParseUUIDPipe, Patch, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class GoalsService {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.goal.findMany({
      where: { userId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  create(userId: string, dto: Record<string, unknown>) {
    return this.prisma.goal.create({
      data: { id: (dto.id as string) ?? randomUUID(), userId, ...dto } as never,
    });
  }

  async update(userId: string, id: string, dto: Record<string, unknown>) {
    await this.prisma.goal.findFirstOrThrow({ where: { id, userId } });
    return this.prisma.goal.update({ where: { id }, data: dto as never });
  }
}

@ApiTags('goals')
@ApiBearerAuth()
@Controller('goals')
export class GoalsController {
  constructor(private readonly goals: GoalsService) {}

  @Get()
  list(@Req() req: { user: { id: string } }) {
    return this.goals.list(req.user.id);
  }

  @Post()
  create(@Req() req: { user: { id: string } }, @Body() dto: Record<string, unknown>) {
    return this.goals.create(req.user.id, dto);
  }

  @Patch(':id')
  update(
    @Req() req: { user: { id: string } },
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Record<string, unknown>,
  ) {
    return this.goals.update(req.user.id, id, dto);
  }
}

@Module({ controllers: [GoalsController], providers: [GoalsService] })
export class GoalsModule {}

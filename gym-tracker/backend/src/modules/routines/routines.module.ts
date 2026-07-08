import {
  Body, Controller, Delete, Get, HttpCode, Injectable, Module,
  NotFoundException, Param, ParseUUIDPipe, Patch, Post, Query, Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../common/prisma/prisma.service';

const ROUTINE_INCLUDE = {
  exercises: {
    orderBy: { position: 'asc' as const },
    include: { exercise: { include: { media: true } }, sets: { orderBy: { setNumber: 'asc' as const } } },
  },
};

@Injectable()
export class RoutinesService {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string, archived = false) {
    return this.prisma.routine.findMany({
      where: { userId, deletedAt: null, isArchived: archived },
      orderBy: { updatedAt: 'desc' },
      include: ROUTINE_INCLUDE,
    });
  }

  async byId(userId: string, id: string) {
    const routine = await this.prisma.routine.findFirst({
      where: { id, userId, deletedAt: null },
      include: ROUTINE_INCLUDE,
    });
    if (!routine) throw new NotFoundException();
    return routine;
  }

  /** Crea la rutina con ejercicios anidados (supersets/dropsets/giant sets/circuitos vía groupId+groupType). */
  create(userId: string, dto: any) {
    return this.prisma.routine.create({
      data: {
        id: dto.id ?? randomUUID(),
        userId,
        name: dto.name,
        description: dto.description,
        isTemplate: dto.isTemplate ?? false,
        exercises: {
          create: (dto.exercises ?? []).map((e: any) => ({
            id: e.id ?? randomUUID(),
            exerciseId: e.exerciseId,
            position: e.position,
            groupId: e.groupId,
            groupType: e.groupType,
            orderInGroup: e.orderInGroup,
            restSeconds: e.restSeconds ?? 120,
            notes: e.notes,
            sets: {
              create: (e.sets ?? []).map((s: any) => ({ id: s.id ?? randomUUID(), ...s })),
            },
          })),
        },
      },
      include: ROUTINE_INCLUDE,
    });
  }

  async duplicate(userId: string, id: string) {
    const original = await this.byId(userId, id);
    return this.create(userId, {
      name: `${original.name} (copia)`,
      description: original.description,
      exercises: original.exercises.map((e) => ({
        exerciseId: e.exerciseId,
        position: e.position,
        groupId: e.groupId ? randomUUID() : null, // nuevo grupo, misma estructura
        groupType: e.groupType,
        orderInGroup: e.orderInGroup,
        restSeconds: e.restSeconds,
        notes: e.notes,
        sets: e.sets.map(({ id: _id, routineExerciseId: _re, ...s }) => s),
      })),
    });
  }

  /** Genera un código corto compartible (importable por otros usuarios). */
  async share(userId: string, id: string) {
    await this.byId(userId, id);
    const shareCode = `IF-${randomUUID().slice(0, 5).toUpperCase()}`;
    await this.prisma.routine.update({ where: { id }, data: { shareCode } });
    return { shareCode, url: `https://ironflow.app/r/${shareCode}` };
  }

  async importByCode(userId: string, shareCode: string) {
    const source = await this.prisma.routine.findUnique({
      where: { shareCode },
      include: ROUTINE_INCLUDE,
    });
    if (!source) throw new NotFoundException('Código no válido');
    return this.duplicate(source.userId, source.id).then((copy) =>
      this.prisma.routine.update({ where: { id: copy.id }, data: { userId, name: source.name } }),
    );
  }

  async update(userId: string, id: string, dto: any) {
    await this.byId(userId, id);
    return this.prisma.routine.update({
      where: { id },
      data: { name: dto.name, description: dto.description, isArchived: dto.isArchived, folder: dto.folder },
      include: ROUTINE_INCLUDE,
    });
  }

  async remove(userId: string, id: string) {
    await this.byId(userId, id);
    await this.prisma.routine.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}

@ApiTags('routines')
@ApiBearerAuth()
@Controller('routines')
export class RoutinesController {
  constructor(private readonly routines: RoutinesService) {}

  @Get()
  list(@Req() req: { user: { id: string } }, @Query('archived') archived?: string) {
    return this.routines.list(req.user.id, archived === 'true');
  }

  @Post()
  create(@Req() req: { user: { id: string } }, @Body() dto: unknown) {
    return this.routines.create(req.user.id, dto);
  }

  @Get(':id')
  byId(@Req() req: { user: { id: string } }, @Param('id', ParseUUIDPipe) id: string) {
    return this.routines.byId(req.user.id, id);
  }

  @Patch(':id')
  update(@Req() req: { user: { id: string } }, @Param('id', ParseUUIDPipe) id: string, @Body() dto: unknown) {
    return this.routines.update(req.user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Req() req: { user: { id: string } }, @Param('id', ParseUUIDPipe) id: string) {
    return this.routines.remove(req.user.id, id);
  }

  @Post(':id/duplicate')
  duplicate(@Req() req: { user: { id: string } }, @Param('id', ParseUUIDPipe) id: string) {
    return this.routines.duplicate(req.user.id, id);
  }

  @Post(':id/share')
  share(@Req() req: { user: { id: string } }, @Param('id', ParseUUIDPipe) id: string) {
    return this.routines.share(req.user.id, id);
  }

  @Post('import')
  import_(@Req() req: { user: { id: string } }, @Body() dto: { shareCode: string }) {
    return this.routines.importByCode(req.user.id, dto.shareCode);
  }
}

@Module({ controllers: [RoutinesController], providers: [RoutinesService] })
export class RoutinesModule {}

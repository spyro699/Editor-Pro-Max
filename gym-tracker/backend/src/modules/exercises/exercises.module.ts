import { Controller, Get, Injectable, Module, NotFoundException, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class ExercisesService {
  constructor(private readonly prisma: PrismaService) {}

  /** Búsqueda con filtros combinables sobre la biblioteca (1000+ ejercicios, seed global). */
  async search(filters: {
    q?: string;
    muscle?: string;
    equipment?: string;
    level?: string;
    type?: string;
    sort?: string;
    cursor?: string;
    limit: number;
  }) {
    const rows = await this.prisma.exercise.findMany({
      where: {
        deletedAt: null,
        ...(filters.q ? { name: { contains: filters.q, mode: 'insensitive' } } : {}),
        ...(filters.muscle ? { muscles: { some: { muscle: { slug: filters.muscle } } } } : {}),
        ...(filters.equipment ? { equipment: { slug: filters.equipment } } : {}),
        ...(filters.level ? { difficulty: filters.level as never } : {}),
        ...(filters.type ? { type: filters.type as never } : {}),
      },
      orderBy: filters.sort === 'name' ? { name: 'asc' } : { popularity: 'desc' },
      include: { equipment: true, muscles: { include: { muscle: true } }, media: true },
      take: filters.limit + 1,
      ...(filters.cursor ? { cursor: { id: filters.cursor }, skip: 1 } : {}),
    });
    const hasMore = rows.length > filters.limit;
    const page = hasMore ? rows.slice(0, filters.limit) : rows;
    return { data: page.map(this.toDto), nextCursor: hasMore ? page.at(-1)!.id : null };
  }

  async byId(id: string) {
    const ex = await this.prisma.exercise.findFirst({
      where: { id, deletedAt: null },
      include: { equipment: true, muscles: { include: { muscle: true } }, media: true },
    });
    if (!ex) throw new NotFoundException();
    return this.toDto(ex);
  }

  private toDto(ex: {
    muscles: Array<{ isPrimary: boolean; muscle: { slug: string } }>;
    equipment: { slug: string };
    media: Array<{ kind: string; url: string }>;
  } & Record<string, unknown>) {
    return {
      ...ex,
      equipment: ex.equipment.slug,
      primaryMuscles: ex.muscles.filter((m) => m.isPrimary).map((m) => m.muscle.slug),
      secondaryMuscles: ex.muscles.filter((m) => !m.isPrimary).map((m) => m.muscle.slug),
      muscles: undefined,
    };
  }
}

@ApiTags('exercises')
@ApiBearerAuth()
@Controller('exercises')
export class ExercisesController {
  constructor(private readonly exercises: ExercisesService) {}

  @Get()
  search(
    @Query('q') q?: string,
    @Query('muscle') muscle?: string,
    @Query('equipment') equipment?: string,
    @Query('level') level?: string,
    @Query('type') type?: string,
    @Query('sort') sort?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit = '50',
  ) {
    return this.exercises.search({
      q, muscle, equipment, level, type, sort, cursor,
      limit: Math.min(Number(limit), 200),
    });
  }

  @Get(':id')
  byId(@Param('id', ParseUUIDPipe) id: string) {
    return this.exercises.byId(id);
  }
}

@Module({ controllers: [ExercisesController], providers: [ExercisesService] })
export class ExercisesModule {}

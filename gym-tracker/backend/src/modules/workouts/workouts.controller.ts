import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { WorkoutsService } from './workouts.service';
import { LogSetDto, StartWorkoutDto } from './dto/workout.dto';

@ApiTags('workouts')
@ApiBearerAuth()
@Controller('workouts')
export class WorkoutsController {
  constructor(private readonly workouts: WorkoutsService) {}

  @Post()
  start(@Req() req: { user: { id: string } }, @Body() dto: StartWorkoutDto) {
    return this.workouts.start(req.user.id, dto);
  }

  @Get()
  history(
    @Req() req: { user: { id: string } },
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit = '20',
  ) {
    return this.workouts.history(
      req.user.id,
      from ? new Date(from) : undefined,
      to ? new Date(to) : undefined,
      cursor,
      Math.min(Number(limit), 200),
    );
  }

  @Post(':id/sets')
  logSet(
    @Req() req: { user: { id: string } },
    @Param('id', ParseUUIDPipe) sessionId: string,
    @Body() dto: LogSetDto,
  ) {
    return this.workouts.logSet(req.user.id, sessionId, dto);
  }

  @Post(':id/finish')
  finish(@Req() req: { user: { id: string } }, @Param('id', ParseUUIDPipe) sessionId: string) {
    return this.workouts.finish(req.user.id, sessionId);
  }
}

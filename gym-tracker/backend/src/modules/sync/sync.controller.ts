import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SyncMutation, SyncService } from './sync.service';
import { ArrayMaxSize, IsArray } from 'class-validator';

class PushDto {
  @IsArray() @ArrayMaxSize(500) mutations!: SyncMutation[];
}

@ApiTags('sync')
@ApiBearerAuth()
@Controller('sync')
export class SyncController {
  constructor(private readonly sync: SyncService) {}

  @Post('push')
  push(@Req() req: { user: { id: string } }, @Body() dto: PushDto) {
    return this.sync.push(req.user.id, dto.mutations);
  }

  @Get('pull')
  pull(@Req() req: { user: { id: string } }, @Query('cursor') cursor?: string) {
    return this.sync.pull(req.user.id, cursor);
  }
}

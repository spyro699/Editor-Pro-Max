import { Body, Controller, Param, ParseUUIDPipe, Post, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { Req } from '@nestjs/common';
import { AiTrainerService } from './ai-trainer.service';
import { IsString, IsUUID, MaxLength } from 'class-validator';

class AdaptRoutineDto {
  @IsUUID() routineId!: string;
  @IsString() @MaxLength(500) constraint!: string;
}

class ChatMessageDto {
  @IsString() @MaxLength(2000) content!: string;
}

@ApiTags('ai')
@ApiBearerAuth()
@Controller('ai')
export class AiTrainerController {
  constructor(private readonly ai: AiTrainerService) {}

  @Post('adapt-routine')
  adapt(@Req() req: { user: { id: string } }, @Body() dto: AdaptRoutineDto) {
    return this.ai.adaptRoutine(req.user.id, dto.routineId, dto.constraint);
  }

  @Post('conversations/:id/messages')
  async chat(
    @Req() req: { user: { id: string } },
    @Param('id', ParseUUIDPipe) conversationId: string,
    @Body() dto: ChatMessageDto,
    @Res() res: Response,
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    try {
      for await (const chunk of this.ai.chat(req.user.id, conversationId, dto.content)) {
        res.write(`data: ${JSON.stringify({ delta: chunk })}\n\n`);
      }
      res.write('data: [DONE]\n\n');
    } finally {
      res.end();
    }
  }
}

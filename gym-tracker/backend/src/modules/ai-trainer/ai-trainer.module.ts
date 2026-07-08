import { Module } from '@nestjs/common';
import { AiTrainerController } from './ai-trainer.controller';
import { AiTrainerService } from './ai-trainer.service';

@Module({
  controllers: [AiTrainerController],
  providers: [AiTrainerService],
  exports: [AiTrainerService],
})
export class AiTrainerModule {}

import {
  IsDate,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class StartWorkoutDto {
  @IsUUID() id!: string; // UUIDv7 generado en cliente (offline-first)
  @IsOptional() @IsUUID() routineId?: string;
  @IsOptional() @IsString() name?: string;
  @Type(() => Date) @IsDate() startedAt!: Date;
}

export class LogSetDto {
  @IsUUID() id!: string;
  @IsUUID() sessionExerciseId!: string;
  @IsInt() @Min(1) setNumber!: number;
  @IsOptional() @IsIn(['NORMAL', 'WARMUP', 'DROP', 'FAILURE', 'AMRAP'])
  setType?: 'NORMAL' | 'WARMUP' | 'DROP' | 'FAILURE' | 'AMRAP';
  @IsNumber() @Min(0) weightKg!: number;
  @IsInt() @Min(0) reps!: number;
  @IsOptional() @IsNumber() @Min(1) @Max(10) rpe?: number;
  @IsOptional() @IsInt() @Min(0) rir?: number;
  @IsOptional() @IsString() tempo?: string; // "3-1-1-0"
  @IsOptional() @IsInt() @Min(0) restSeconds?: number;
  @IsOptional() @IsInt() @Min(0) durationSeconds?: number;
  @IsOptional() @IsString() notes?: string;
  @Type(() => Date) @IsDate() performedAt!: Date;
}

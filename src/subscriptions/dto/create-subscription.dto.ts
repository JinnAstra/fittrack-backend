import { IsDateString, IsEnum, IsInt, Min } from 'class-validator';
import { SubscriptionStatus } from '../entities/subscription.entity.js';

export class CreateSubscriptionDto {
  @IsInt()
  @Min(1)
  memberId!: number;

  @IsInt()
  @Min(1)
  planId!: number;

  @IsDateString()
  startDate!: string;

  @IsDateString()
  endDate!: string;

  @IsEnum(SubscriptionStatus)
  status!: SubscriptionStatus;
}

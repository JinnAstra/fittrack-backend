import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Member } from '../members/entities/member.entity.js';
import { Subscription } from '../subscriptions/entities/subscription.entity.js';
import { AccessLog } from './entities/access-log.entity.js';
import { AccessLogsController } from './access-logs.controller.js';
import { AccessLogsService } from './access-logs.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([AccessLog, Member, Subscription])],
  controllers: [AccessLogsController],
  providers: [AccessLogsService],
})
export class AccessLogsModule {}

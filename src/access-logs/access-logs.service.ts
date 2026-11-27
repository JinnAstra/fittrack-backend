import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { Member } from '../members/entities/member.entity.js';
import { Subscription, SubscriptionStatus } from '../subscriptions/entities/subscription.entity.js';
import { CheckInDto } from './dto/check-in.dto.js';
import { AccessLog, AccessLogStatus } from './entities/access-log.entity.js';

@Injectable()
export class AccessLogsService {
  constructor(
    @InjectRepository(AccessLog)
    private readonly accessLogsRepository: Repository<AccessLog>,
    @InjectRepository(Member)
    private readonly membersRepository: Repository<Member>,
    @InjectRepository(Subscription)
    private readonly subscriptionsRepository: Repository<Subscription>,
  ) {}

  findAll() {
    return this.accessLogsRepository.find({ relations: { member: true } });
  }

  findForMemberEmail(email: string) {
    return this.accessLogsRepository.find({
      where: { member: { email: email.trim().toLowerCase() } },
      relations: { member: true },
      order: { accessedAt: 'DESC' },
    });
  }

  async checkInForMemberEmail(email: string) {
    const member = await this.membersRepository.findOne({ where: { email: email.trim().toLowerCase() } });
    return this.checkIn({ memberId: member?.id ?? 0 });
  }

  async checkIn(dto: CheckInDto) {
    const accessedAt = new Date();
    const member = await this.membersRepository.findOne({ where: { id: dto.memberId } });

    if (!member) {
      return this.saveLog(null, AccessLogStatus.DENIED, 'MEMBER_NOT_FOUND', accessedAt);
    }

    if (!member.isActive) {
      return this.saveLog(member.id, AccessLogStatus.DENIED, 'MEMBER_INACTIVE', accessedAt);
    }

    const subscription = await this.subscriptionsRepository.findOne({
      where: {
        memberId: member.id,
        status: SubscriptionStatus.ACTIVE,
        startDate: LessThanOrEqual(accessedAt),
        endDate: MoreThanOrEqual(accessedAt),
      },
    });

    if (!subscription) {
      return this.saveLog(
        member.id,
        AccessLogStatus.DENIED,
        'NO_ACTIVE_SUBSCRIPTION',
        accessedAt,
      );
    }

    return this.saveLog(member.id, AccessLogStatus.GRANTED, 'ACCESS_GRANTED', accessedAt);
  }

  async findOne(id: number) {
    const log = await this.accessLogsRepository.findOne({
      where: { id },
      relations: { member: true },
    });
    if (!log) {
      throw new NotFoundException(`Access log with id ${id} not found`);
    }
    return log;
  }

  findByMember(memberId: number) {
    return this.accessLogsRepository.find({
      where: { memberId },
      relations: { member: true },
      order: { accessedAt: 'DESC' },
    });
  }

  async remove(id: number) {
    const log = await this.findOne(id);
    await this.accessLogsRepository.remove(log);
  }

  private saveLog(
    memberId: number | null,
    status: AccessLogStatus,
    reason: string,
    accessedAt: Date,
  ) {
    return this.accessLogsRepository.save(
      this.accessLogsRepository.create({ memberId, status, reason, accessedAt }),
    );
  }
}

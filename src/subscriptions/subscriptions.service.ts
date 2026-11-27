import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateSubscriptionDto } from './dto/create-subscription.dto.js';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto.js';
import { Subscription } from './entities/subscription.entity.js';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptionsRepository: Repository<Subscription>,
  ) {}

  findAll() {
    return this.subscriptionsRepository.find({ relations: { member: true, plan: true } });
  }

  findForMemberEmail(email: string) {
    return this.subscriptionsRepository.find({
      where: { member: { email: email.trim().toLowerCase() } },
      relations: { member: true, plan: true },
      order: { startDate: 'DESC' },
    });
  }

  async findOne(id: number) {
    const subscription = await this.subscriptionsRepository.findOne({
      where: { id },
      relations: { member: true, plan: true },
    });
    if (!subscription) {
      throw new NotFoundException(`Subscription with id ${id} not found`);
    }
    return subscription;
  }

  create(dto: CreateSubscriptionDto) {
    return this.subscriptionsRepository.save(this.subscriptionsRepository.create(dto));
  }

  async update(id: number, dto: UpdateSubscriptionDto) {
    const subscription = await this.findOne(id);
    Object.assign(subscription, dto);
    return this.subscriptionsRepository.save(subscription);
  }

  async remove(id: number) {
    const subscription = await this.findOne(id);
    await this.subscriptionsRepository.remove(subscription);
  }
}

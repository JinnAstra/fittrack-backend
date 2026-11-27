import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateMembershipPlanDto } from './dto/create-membership-plan.dto.js';
import { UpdateMembershipPlanDto } from './dto/update-membership-plan.dto.js';
import { MembershipPlan } from './entities/membership-plan.entity.js';

@Injectable()
export class PlansService {
  constructor(
    @InjectRepository(MembershipPlan)
    private readonly plansRepository: Repository<MembershipPlan>,
  ) {}

  findAll() {
    return this.plansRepository.find();
  }

  async findOne(id: number) {
    const plan = await this.plansRepository.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException(`Membership plan with id ${id} not found`);
    }
    return plan;
  }

  create(dto: CreateMembershipPlanDto) {
    return this.plansRepository.save(this.plansRepository.create(dto));
  }

  async update(id: number, dto: UpdateMembershipPlanDto) {
    const plan = await this.findOne(id);
    Object.assign(plan, dto);
    return this.plansRepository.save(plan);
  }

  async remove(id: number) {
    const plan = await this.findOne(id);
    await this.plansRepository.remove(plan);
  }
}

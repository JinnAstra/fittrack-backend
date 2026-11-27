import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateMemberDto } from './dto/create-member.dto.js';
import { UpdateMemberDto } from './dto/update-member.dto.js';
import { Member } from './entities/member.entity.js';

@Injectable()
export class MembersService {
  constructor(
    @InjectRepository(Member)
    private readonly membersRepository: Repository<Member>,
  ) {}

  findAll() {
    return this.membersRepository.find();
  }

  async findByEmail(email: string) {
    const member = await this.membersRepository.findOne({ where: { email: email.trim().toLowerCase() } });
    if (!member) throw new NotFoundException('Member profile not found');
    return member;
  }

  async findOne(id: number) {
    const member = await this.membersRepository.findOne({ where: { id } });
    if (!member) {
      throw new NotFoundException(`Member with id ${id} not found`);
    }

    return member;
  }

  create(createMemberDto: CreateMemberDto) {
    const member = this.membersRepository.create(createMemberDto);
    return this.membersRepository.save(member);
  }

  async update(id: number, updateMemberDto: UpdateMemberDto) {
    const member = await this.findOne(id);
    Object.assign(member, updateMemberDto);
    return this.membersRepository.save(member);
  }

  async remove(id: number) {
    const member = await this.findOne(id);
    await this.membersRepository.remove(member);
  }
}

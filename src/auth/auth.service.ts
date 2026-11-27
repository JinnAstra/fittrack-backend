import { Injectable, ConflictException, NotFoundException, OnModuleInit, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity.js';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { Role } from './roles.enum.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { Member } from '../members/entities/member.entity.js';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Member)
    private memberRepository: Repository<Member>,
    private jwtService: JwtService,
  ) {}

  async onModuleInit() {
    await this.seedTestUsers();
  }

  async seedTestUsers() {
    const testUsers = [
      { email: 'fittrack.admin@example.com', fullName: 'FitTrack Admin', password: 'FitTrackAdmin2026!', role: Role.ADMIN },
      { email: 'fittrack.staff@example.com', fullName: 'FitTrack Staff', password: 'FitTrackStaff2026!', role: Role.STAFF },
      { email: 'fittrack.member@example.com', fullName: 'FitTrack Member', password: 'FitTrackMember2026!', role: Role.MEMBER },
    ];

    for (const testUser of testUsers) {
      const email = testUser.email.trim().toLowerCase();
      let user = await this.userRepository
        .createQueryBuilder('user')
        .addSelect('user.passwordHash')
        .where('LOWER(user.email) = :email', { email })
        .getOne();
      if (!user) {
        user = this.userRepository.create({ email, fullName: testUser.fullName, passwordHash: await bcrypt.hash(testUser.password, 12), role: testUser.role, isActive: true, isDemo: true });
      } else {
        user.email = email;
        user.fullName = testUser.fullName;
        user.role = testUser.role;
        user.isActive = true;
        user.isDemo = true;
        if (!user.passwordHash || !(await bcrypt.compare(testUser.password, user.passwordHash))) {
          user.passwordHash = await bcrypt.hash(testUser.password, 12);
        }
      }
      await this.userRepository.save(user);

      if (testUser.role === Role.MEMBER) {
        const member = await this.memberRepository.findOne({ where: { email } });
        if (!member) await this.memberRepository.save(this.memberRepository.create({ email, fullName: testUser.fullName, isActive: true }));
      }
    }
  }

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);
    const user = this.userRepository.create({
      email,
      fullName: dto.fullName.trim(),
      passwordHash: hashedPassword,
      role: Role.MEMBER,
      isActive: true,
      isDemo: false,
    });

    await this.userRepository.save(user);
    return { message: 'User registered successfully', email: user.email };
  }

  findAllUsers() {
    return this.userRepository.find({ select: { id: true, email: true, fullName: true, role: true, isActive: true, createdAt: true, updatedAt: true } });
  }

  async createUser(dto: CreateUserDto) {
    const email = dto.email.trim().toLowerCase();
    if (await this.userRepository.findOne({ where: { email } })) throw new ConflictException('Email already exists');
    const user = this.userRepository.create({ email, fullName: dto.fullName.trim(), passwordHash: await bcrypt.hash(dto.password, 12), role: dto.role, isActive: dto.isActive ?? true, isDemo: false });
    const saved = await this.userRepository.save(user);
    return { id: saved.id, email: saved.email, fullName: saved.fullName, role: saved.role, isActive: saved.isActive };
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User with id ${id} not found`);
    if (dto.email) user.email = dto.email.trim().toLowerCase();
    if (dto.fullName) user.fullName = dto.fullName.trim();
    if (dto.role) user.role = dto.role;
    if (dto.isActive !== undefined) user.isActive = dto.isActive;
    if (dto.password) user.passwordHash = await bcrypt.hash(dto.password, 12);
    const saved = await this.userRepository.save(user);
    return { id: saved.id, email: saved.email, fullName: saved.fullName, role: saved.role, isActive: saved.isActive };
  }

  async removeUser(id: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User with id ${id} not found`);
    await this.userRepository.remove(user);
  }

  async login(dto: LoginDto) {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: dto.email.trim().toLowerCase() })
      .getOne();
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, email: user.email, fullName: user.fullName, role: user.role };
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}

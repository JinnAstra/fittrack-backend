import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../auth/roles.enum.js';
import { AccessLogsService } from './access-logs.service.js';
import { CheckInDto } from './dto/check-in.dto.js';

@Controller('access-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AccessLogsController {
  constructor(private readonly accessLogsService: AccessLogsService) {}

  @Get()
  @Roles(Role.ADMIN, Role.STAFF)
  findAll() {
    return this.accessLogsService.findAll();
  }

  @Post('check-in')
  @Roles(Role.ADMIN, Role.STAFF)
  checkIn(@Body() dto: CheckInDto) {
    return this.accessLogsService.checkIn(dto);
  }

  @Post('me/check-in')
  @Roles(Role.MEMBER)
  checkInForMember(@Req() request: Request) {
    return this.accessLogsService.checkInForMemberEmail((request.user as { email: string }).email);
  }

  @Get('me')
  @Roles(Role.MEMBER)
  me(@Req() request: Request) {
    return this.accessLogsService.findForMemberEmail((request.user as { email: string }).email);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.STAFF)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.accessLogsService.findOne(id);
  }

  @Get('member/:memberId')
  @Roles(Role.ADMIN, Role.STAFF)
  findByMember(@Param('memberId', ParseIntPipe) memberId: number) {
    return this.accessLogsService.findByMember(memberId);
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.STAFF)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.accessLogsService.remove(id);
  }
}

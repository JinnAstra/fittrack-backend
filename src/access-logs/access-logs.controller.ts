import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AccessLogsService } from './access-logs.service.js';
import { CheckInDto } from './dto/check-in.dto.js';

@Controller('access-logs')
@UseGuards(JwtAuthGuard)
export class AccessLogsController {
  constructor(private readonly accessLogsService: AccessLogsService) {}

  @Get()
  findAll() {
    return this.accessLogsService.findAll();
  }

  @Post('check-in')
  checkIn(@Body() dto: CheckInDto) {
    return this.accessLogsService.checkIn(dto);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.accessLogsService.findOne(id);
  }

  @Get('member/:memberId')
  findByMember(@Param('memberId', ParseIntPipe) memberId: number) {
    return this.accessLogsService.findByMember(memberId);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.accessLogsService.remove(id);
  }
}

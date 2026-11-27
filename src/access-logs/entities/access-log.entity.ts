import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Member } from '../../members/entities/member.entity.js';

export enum AccessLogStatus {
  GRANTED = 'GRANTED',
  DENIED = 'DENIED',
}

@Entity('access_logs')
export class AccessLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  memberId: number | null;

  @Column({ type: 'enum', enum: AccessLogStatus })
  status: AccessLogStatus;

  @Column({ type: 'varchar', length: 255 })
  reason: string;

  @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
  accessedAt: Date;

  @ManyToOne(() => Member, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'memberId' })
  member: Member | null;
}

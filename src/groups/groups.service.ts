import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateGroupDto } from './dto/create-group.dto.js';
import { AddStudentDto } from './dto/add-student.dto.js';
import { ActiveGroupRow, ActiveGroup } from './groups.types.js';
import { Group, GroupStudent } from '../../prisma/generated/prisma/client.js';

@Injectable()
export class GroupsService {
  private readonly logger = new Logger(GroupsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateGroupDto): Promise<Group> {
    return this.prisma.group.create({
      data: {
        name: dto.name,
        startDate: new Date(dto.startDate),
      },
    });
  }

  async findAll(): Promise<Group[]> {
    return this.prisma.group.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string): Promise<Group> {
    const group = await this.prisma.group.findUnique({ where: { id } });
    if (!group) {
      throw new NotFoundException(`Group with id "${id}" not found`);
    }
    return group;
  }

  async getActive(): Promise<ActiveGroup[]> {
    const rows = await this.prisma.$queryRaw<ActiveGroupRow[]>`
      SELECT
        g.id,
        g.name,
        g.start_date,
        g.created_at,
        COUNT(gs.student_id) AS student_count
      FROM groups g
      LEFT JOIN group_students gs ON gs.group_id = g.id
      WHERE g.start_date <= CURRENT_DATE
      GROUP BY g.id, g.name, g.start_date, g.created_at
      HAVING COUNT(gs.student_id) >= 5
      ORDER BY g.created_at DESC
    `;

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      startDate: row.start_date,
      createdAt: row.created_at,
      studentCount: Number(row.student_count),
    }));
  }

  async addStudent(groupId: string, dto: AddStudentDto): Promise<GroupStudent> {
    const { studentId } = dto;

    return this.prisma.$transaction(async (tx) => {
      const group = await tx.group.findUnique({ where: { id: groupId } });
      if (!group) {
        throw new NotFoundException(`Group with id "${groupId}" not found`);
      }

      const student = await tx.student.findUnique({ where: { id: studentId } });
      if (!student) {
        throw new NotFoundException(`Student with id "${studentId}" not found`);
      }

      const existing = await tx.groupStudent.findUnique({
        where: { groupId_studentId: { groupId, studentId } },
      });
      if (existing) {
        throw new ConflictException('Student is already in this group');
      }

      const record = await tx.groupStudent.create({
        data: { groupId, studentId },
      });

      this.logger.log(`Student "${studentId}" added to group "${groupId}"`);
      return record;
    });
  }
}

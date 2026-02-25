import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { isPrismaError } from '../common/prisma.errors.js';
import { Student } from '../../prisma/generated/prisma/client.js';

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateStudentDto): Promise<Student> {
    try {
      return await this.prisma.student.create({ data: dto });
    } catch (error) {
      if (isPrismaError(error, 'P2002')) {
        throw new ConflictException(
          `Student with email "${dto.email}" already exists`,
        );
      }
      throw error;
    }
  }

  async findAll(): Promise<Student[]> {
    return this.prisma.student.findMany({ orderBy: { createdAt: 'desc' } });
  }
}

import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { GroupsService } from './groups.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { ActiveGroupRow } from './groups.types.js';

type JestFn = ReturnType<typeof jest.fn>;

type PrismaServiceMock = {
  group: { create: JestFn; findMany: JestFn; findUnique: JestFn };
  student: { findUnique: JestFn };
  groupStudent: { findUnique: JestFn; create: JestFn };
  $queryRaw: JestFn;
  $transaction: JestFn;
  $connect: JestFn;
  $disconnect: JestFn;
};

describe('GroupsService', () => {
  let service: GroupsService;
  let prisma: PrismaServiceMock;

  const mockPrismaService = (): PrismaServiceMock => ({
    group: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    student: {
      findUnique: jest.fn(),
    },
    groupStudent: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    $queryRaw: jest.fn(),
    $transaction: jest.fn(),
    $connect: jest.fn(),
    $disconnect: jest.fn(),
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GroupsService,
        { provide: PrismaService, useFactory: mockPrismaService },
      ],
    }).compile();

    service = module.get<GroupsService>(GroupsService);
    prisma = module.get(PrismaService);
  });

  describe('getActive()', () => {
    it('should return formatted active groups from SQL aggregation', async () => {
      const now = new Date();
      const pastDate = new Date('2026-01-01');

      const rawRows: ActiveGroupRow[] = [
        {
          id: 'group-uuid-1',
          name: 'Math Group',
          start_date: pastDate,
          created_at: now,
          student_count: BigInt(7),
        },
        {
          id: 'group-uuid-2',
          name: 'Science Group',
          start_date: pastDate,
          created_at: now,
          student_count: BigInt(5),
        },
      ];

      prisma.$queryRaw.mockResolvedValue(rawRows);

      const result = await service.getActive();

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 'group-uuid-1',
        name: 'Math Group',
        startDate: pastDate,
        createdAt: now,
        studentCount: 7,
      });
      expect(result[1].studentCount).toBe(5);
    });

    it('should return empty array when no active groups exist', async () => {
      prisma.$queryRaw.mockResolvedValue([]);

      const result = await service.getActive();

      expect(result).toEqual([]);
    });

    it('should call $queryRaw with a template literal (SQL aggregation)', async () => {
      prisma.$queryRaw.mockResolvedValue([]);

      await service.getActive();

      expect(prisma.$queryRaw).toHaveBeenCalledTimes(1);
    });

    it('should correctly convert BigInt student_count to Number', async () => {
      const rawRows: ActiveGroupRow[] = [
        {
          id: 'group-uuid-3',
          name: 'Art Group',
          start_date: new Date('2023-06-01'),
          created_at: new Date(),
          student_count: BigInt(10),
        },
      ];

      prisma.$queryRaw.mockResolvedValue(rawRows);

      const result = await service.getActive();

      expect(typeof result[0].studentCount).toBe('number');
      expect(result[0].studentCount).toBe(10);
    });
  });

  describe('findOne()', () => {
    it('should throw NotFoundException when group does not exist', async () => {
      prisma.group.findUnique.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should return the group when it exists', async () => {
      const group = {
        id: 'abc',
        name: 'Test',
        startDate: new Date(),
        createdAt: new Date(),
      };
      prisma.group.findUnique.mockResolvedValue(group);

      const result = await service.findOne('abc');

      expect(result).toEqual(group);
    });
  });

  describe('addStudent()', () => {
    it('should throw NotFoundException if group does not exist', async () => {
      prisma.$transaction.mockImplementation(
        async (fn: (tx: PrismaServiceMock) => Promise<unknown>) => {
          const groupFindUnique: JestFn = jest.fn();
          groupFindUnique.mockResolvedValue(null);
          const tx: PrismaServiceMock = {
            group: { ...prisma.group, findUnique: groupFindUnique },
            student: { findUnique: jest.fn() },
            groupStudent: { findUnique: jest.fn(), create: jest.fn() },
            $queryRaw: jest.fn(),
            $transaction: jest.fn(),
            $connect: jest.fn(),
            $disconnect: jest.fn(),
          };
          return fn(tx);
        },
      );

      await expect(
        service.addStudent('bad-group-id', { studentId: 'some-student-id' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException if student already in group', async () => {
      prisma.$transaction.mockImplementation(
        async (fn: (tx: PrismaServiceMock) => Promise<unknown>) => {
          const groupFindUnique: JestFn = jest.fn();
          groupFindUnique.mockResolvedValue({ id: 'g1' });
          const studentFindUnique: JestFn = jest.fn();
          studentFindUnique.mockResolvedValue({ id: 's1' });
          const groupStudentFindUnique: JestFn = jest.fn();
          groupStudentFindUnique.mockResolvedValue({
            groupId: 'g1',
            studentId: 's1',
          });
          const tx: PrismaServiceMock = {
            group: { ...prisma.group, findUnique: groupFindUnique },
            student: { findUnique: studentFindUnique },
            groupStudent: {
              findUnique: groupStudentFindUnique,
              create: jest.fn(),
            },
            $queryRaw: jest.fn(),
            $transaction: jest.fn(),
            $connect: jest.fn(),
            $disconnect: jest.fn(),
          };
          return fn(tx);
        },
      );

      await expect(
        service.addStudent('g1', { studentId: 's1' }),
      ).rejects.toThrow(ConflictException);
    });
  });
});

import { ApiProperty } from '@nestjs/swagger';

export class GroupResponseDto {
  @ApiProperty({ example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479' })
  id: string;

  @ApiProperty({ example: 'Group A' })
  name: string;

  @ApiProperty({ example: '2026-02-01T00:00:00.000Z' })
  startDate: Date;

  @ApiProperty({ example: '2026-01-15T10:30:00.000Z' })
  createdAt: Date;
}

export class ActiveGroupResponseDto extends GroupResponseDto {
  @ApiProperty({ example: 7, description: 'Student count in group' })
  studentCount: number;
}

export class GroupStudentResponseDto {
  @ApiProperty({ example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479' })
  groupId: string;

  @ApiProperty({ example: 'a1b2c3d4-1234-5678-abcd-0e02b2c3d479' })
  studentId: string;

  @ApiProperty({ example: '2026-02-15T08:00:00.000Z' })
  joinedAt: Date;
}

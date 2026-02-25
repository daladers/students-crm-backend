import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { GroupsService } from './groups.service.js';
import { CreateGroupDto } from './dto/create-group.dto.js';
import { AddStudentDto } from './dto/add-student.dto.js';
import {
  GroupResponseDto,
  ActiveGroupResponseDto,
  GroupStudentResponseDto,
} from './dto/group-response.dto.js';

@ApiTags('Groups')
@Controller('groups')
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new group' })
  @ApiResponse({
    status: 201,
    type: GroupResponseDto,
    description: 'Group successfully created',
  })
  @ApiResponse({ status: 400, description: 'Invalid data' })
  create(@Body() dto: CreateGroupDto) {
    return this.groupsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get list of all groups' })
  @ApiResponse({
    status: 200,
    type: [GroupResponseDto],
    description: 'List of groups',
  })
  findAll() {
    return this.groupsService.findAll();
  }

  @Get('active')
  @ApiOperation({ summary: 'Get active groups' })
  @ApiResponse({
    status: 200,
    type: [ActiveGroupResponseDto],
    description: 'List of active groups',
  })
  getActive() {
    return this.groupsService.getActive();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get group by ID' })
  @ApiParam({ name: 'id', description: 'Group UUID' })
  @ApiResponse({
    status: 200,
    type: GroupResponseDto,
    description: 'Group data',
  })
  @ApiResponse({ status: 400, description: 'Invalid UUID' })
  @ApiResponse({ status: 404, description: 'Group not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.groupsService.findOne(id);
  }

  @Post(':groupId/students')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Add a student to a group' })
  @ApiParam({ name: 'groupId', description: 'Group UUID' })
  @ApiResponse({
    status: 200,
    type: GroupStudentResponseDto,
    description: 'Student added to group',
  })
  @ApiResponse({ status: 400, description: 'Invalid group UUID' })
  @ApiResponse({ status: 404, description: 'Group or student not found' })
  @ApiResponse({ status: 409, description: 'Student already in this group' })
  addStudent(
    @Param('groupId', ParseUUIDPipe) groupId: string,
    @Body() dto: AddStudentDto,
  ) {
    return this.groupsService.addStudent(groupId, dto);
  }
}

import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ExternalService } from './external.service.js';

@ApiTags('External')
@Controller('external')
export class ExternalController {
  constructor(private readonly externalService: ExternalService) {}

  @Get('courses')
  @ApiOperation({ summary: 'Get list of courses from external source' })
  @ApiResponse({ status: 200, description: 'List of courses' })
  @ApiResponse({
    status: 503,
    description: 'External API unavailable and cache is empty',
  })
  getCourses() {
    return this.externalService.getCourses();
  }
}

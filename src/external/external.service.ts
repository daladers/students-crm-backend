import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { CACHE_TTL_MS, REQUEST_TIMEOUT_MS } from '../common/constants.js';

export interface CourseItem {
  id: number;
  title: string;
  price: number;
}

type RawProduct = CourseItem & Record<string, unknown>;

interface CacheEntry {
  data: CourseItem[];
  expiresAt: number;
}

@Injectable()
export class ExternalService {
  private readonly logger = new Logger(ExternalService.name);
  private cache: CacheEntry | null = null;

  private readonly apiUrl: string;

  constructor(private readonly config: ConfigService) {
    this.apiUrl = this.config.getOrThrow<string>('EXTERNAL_API_URL');
  }

  async getCourses(): Promise<CourseItem[]> {
    const now = Date.now();

    if (this.cache && now < this.cache.expiresAt) {
      this.logger.log('Serving courses from cache');
      return this.cache.data;
    }

    try {
      const response = await axios.get<RawProduct[]>(this.apiUrl, {
        timeout: REQUEST_TIMEOUT_MS,
      });

      const courses: CourseItem[] = response.data.map((item) => ({
        id: item.id,
        title: item.title,
        price: item.price,
      }));

      this.cache = { data: courses, expiresAt: now + CACHE_TTL_MS };
      this.logger.log(`Fetched ${courses.length} courses from external API`);

      return courses;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      this.logger.error(`External API request failed: ${message}`);

      if (this.cache) {
        this.logger.warn('Returning stale cache as fallback');
        return this.cache.data;
      }

      throw new ServiceUnavailableException(
        'External API is unavailable and no cached data exists',
      );
    }
  }
}

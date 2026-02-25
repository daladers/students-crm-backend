import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module.js';

describe('Students CRM API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /students', () => {
    it('should return 200 with an array', () => {
      return request(app.getHttpServer())
        .get('/students')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });

  describe('POST /students', () => {
    it('should return 400 on invalid body', () => {
      return request(app.getHttpServer())
        .post('/students')
        .send({ name: '' })
        .expect(400);
    });
  });

  describe('GET /groups', () => {
    it('should return 200 with an array', () => {
      return request(app.getHttpServer())
        .get('/groups')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });

  describe('GET /groups/active', () => {
    it('should return 200 with an array', () => {
      return request(app.getHttpServer())
        .get('/groups/active')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });

  describe('GET /groups/:id', () => {
    it('should return 404 for unknown id', () => {
      return request(app.getHttpServer())
        .get('/groups/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });
  });
});

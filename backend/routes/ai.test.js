const request = require('supertest');
const app = require('../server');
const { generateNames } = require('../services/geminiService');

// Mock the geminiService
jest.mock('../services/geminiService', () => ({
  generateNames: jest.fn(),
}));

describe('AI Routes', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/ai/generate-names', () => {
    it('should return generated names on a valid request', async () => {
      const mockResponse = JSON.stringify([
        { name: 'Aurora', meaning: 'Dawn' },
        { name: 'Luna', meaning: 'Moon' },
      ]);
      generateNames.mockResolvedValue(mockResponse);

      const res = await request(app)
        .post('/api/ai/generate-names')
        .send({
          gender: 'female',
          themes: ['nature'],
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('names');
      expect(res.body.names).toEqual(JSON.parse(mockResponse));
      expect(generateNames).toHaveBeenCalledTimes(1);
    });

    it('should return a 400 error for invalid gender', async () => {
      const res = await request(app)
        .post('/api/ai/generate-names')
        .send({ gender: 'invalid' });

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('error', "Invalid gender provided.");
    });

    it('should return a 400 error for invalid count', async () => {
      const res = await request(app)
        .post('/api/ai/generate-names')
        .send({ gender: 'female', count: 20 });

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('error', 'Count must be a number between 1 and 10.');
    });

    it('should return a 400 error for invalid startsWith', async () => {
        const res = await request(app)
          .post('/api/ai/generate-names')
          .send({ gender: 'female', startsWith: '123' });
  
        expect(res.statusCode).toEqual(400);
        expect(res.body).toHaveProperty('error', 'StartsWith must be a single alphabet character.');
      });

    it('should return a 400 error if no preferences are provided', async () => {
      const res = await request(app)
        .post('/api/ai/generate-names')
        .send({});

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('error', 'Please provide at least gender, origin, or theme preferences.');
    });

    it('should return 500 if AI service fails to parse', async () => {
        generateNames.mockResolvedValue('not a json');
  
        const res = await request(app)
          .post('/api/ai/generate-names')
          .send({ gender: 'female' });
  
        expect(res.statusCode).toEqual(500);
        expect(res.body).toHaveProperty('error', 'Failed to generate names. Please try again.');
      });

  });
});

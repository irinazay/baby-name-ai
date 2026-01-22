const request = require('supertest');
const app = require('../server');
const db = require('../db');

// Mock the db module
jest.mock('../db', () => ({
  query: jest.fn(),
}));

describe('Names Routes', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/names', () => {
    it('should return saved names for a user', async () => {
      const mockNames = [{ id: 1, name: 'Luna', user_id: 'user123' }];
      db.query.mockResolvedValue({ rows: mockNames });

      const res = await request(app).get('/api/names?userId=user123');

      expect(res.statusCode).toEqual(200);
      expect(res.body).toEqual(mockNames);
      expect(db.query).toHaveBeenCalledWith(
        'SELECT * FROM saved_names WHERE user_id = $1 ORDER BY created_at DESC',
        ['user123']
      );
    });

    it('should return 400 if userId is not provided', async () => {
      const res = await request(app).get('/api/names');
      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('error', 'User ID is required');
    });
  });

  describe('POST /api/names', () => {
    it('should save a new name', async () => {
        const newName = {
            userId: 'user123',
            name: 'Sol',
            gender: 'girl',
            origin: 'latin',
            meaning: 'Sun',
            explanation: 'A bright name'
        };
        db.query
          .mockResolvedValueOnce({ rows: [] }) // For the check
          .mockResolvedValueOnce({ rows: [{ id: 1, ...newName }] }); // For the insert
  
        const res = await request(app)
          .post('/api/names')
          .send(newName);
  
        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('id', 1);
        expect(db.query).toHaveBeenCalledTimes(2);
      });
  
      it('should return 200 if name is already saved', async () => {
        const existingName = { userId: 'user123', name: 'Sol' };
        db.query.mockResolvedValue({ rows: [{ id: 1 }] });
  
        const res = await request(app)
          .post('/api/names')
          .send(existingName);
  
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('message', 'Name already saved');
      });
  });

  describe('DELETE /api/names/:id', () => {
    it('should delete a name', async () => {
        db.query.mockResolvedValue({ rows: [{ id: 1 }] });
  
        const res = await request(app)
          .delete('/api/names/1?userId=user123');
  
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('message', 'Name deleted successfully');
        expect(db.query).toHaveBeenCalledWith(
          'DELETE FROM saved_names WHERE id = $1 AND user_id = $2 RETURNING id',
          ['1', 'user123']
        );
      });
  
      it('should return 404 if name not found', async () => {
        db.query.mockResolvedValue({ rows: [] });
  
        const res = await request(app)
          .delete('/api/names/999?userId=user123');
  
        expect(res.statusCode).toEqual(404);
        expect(res.body).toHaveProperty('error', 'Name not found or unauthorized.');
      });
  });

});

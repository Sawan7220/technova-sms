import request from 'supertest';
import app from '../app';

describe('App Health Check', () => {
  it('should return 200 and a healthy status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Server is healthy');
  });
});

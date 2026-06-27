import request from 'supertest';
import { app } from '../src/app';
import { registerUser } from './helpers';

describe('Login', () => {
  it('400 quando faltam email e senha', async () => {
    const response = await request(app).post('/login').send({});
    expect(response.status).toBe(400);
  });

  it('401 para usuário inexistente', async () => {
    const response = await request(app).post('/login').send({
      email: 'naoexiste@email.com',
      senha: '12345678'
    });
    expect(response.status).toBe(401);
  });

  it('401 para senha incorreta', async () => {
    const { payload } = await registerUser();
    const response = await request(app).post('/login').send({
      email: payload.email,
      senha: 'senha-errada'
    });
    expect(response.status).toBe(401);
  });

  it('200 com token e usuário em login válido', async () => {
    const { payload } = await registerUser();
    const response = await request(app).post('/login').send({
      email: payload.email,
      senha: payload.senha
    });
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
    expect(response.body.user.email).toBe(payload.email);
    expect(response.body.user).not.toHaveProperty('senha');
  });
});

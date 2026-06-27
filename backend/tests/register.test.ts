import request from 'supertest';
import { app } from '../src/app';
import { buildUserPayload, registerUser, uniqueCpf } from './helpers';

describe('Cadastro de usuário', () => {
  it('400 quando faltam campos obrigatórios', async () => {
    const response = await request(app).post('/register').send({ nome: 'Só nome' });
    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('message');
  });

  it('400 para email inválido', async () => {
    const response = await request(app).post('/register').send(buildUserPayload({ email: 'invalido' }));
    expect(response.status).toBe(400);
  });

  it('400 para CPF inválido', async () => {
    const response = await request(app).post('/register').send(buildUserPayload({ cpf: '11111111111' }));
    expect(response.status).toBe(400);
  });

  it('400 para senha fraca', async () => {
    const response = await request(app).post('/register').send(buildUserPayload({ senha: 'abc' }));
    expect(response.status).toBe(400);
  });

  it('201 ao cadastrar com dados válidos', async () => {
    const { response } = await registerUser();
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('message');
  });

  it('409 ao cadastrar email já existente', async () => {
    const { payload } = await registerUser();
    const dup = await request(app).post('/register').send({ ...payload, cpf: uniqueCpf() });
    expect(dup.status).toBe(409);
  });
});

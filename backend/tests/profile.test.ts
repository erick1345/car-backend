import request from 'supertest';
import { app } from '../src/app';
import { getUserToken, uniqueCpf } from './helpers';

describe('Edição do próprio perfil', () => {
  it('401 sem token', async () => {
    const response = await request(app).put('/users/profile').send({
      nome: 'Novo Nome',
      cpf: uniqueCpf(),
      senha: '12345678'
    });
    expect(response.status).toBe(401);
  });

  it('200 ao editar o próprio perfil autenticado', async () => {
    const { token } = await getUserToken();
    const response = await request(app)
      .put('/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Nome Editado', cpf: uniqueCpf(), senha: '87654321' });
    expect(response.status).toBe(200);
    expect(response.body.user.nome).toBe('Nome Editado');
  });

  it('400 ao enviar CPF inválido', async () => {
    const { token } = await getUserToken();
    const response = await request(app)
      .put('/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Nome', cpf: '11111111111', senha: '12345678' });
    expect(response.status).toBe(400);
  });

  it('400 ao tentar alterar o email', async () => {
    const { token, payload } = await getUserToken();
    const response = await request(app)
      .put('/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Nome', cpf: uniqueCpf(), senha: '12345678', email: `outro_${payload.email}` });
    expect(response.status).toBe(400);
  });
});

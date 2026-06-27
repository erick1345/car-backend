import request from 'supertest';
import { app } from '../src/app';
import { getAdminToken, getUserToken } from './helpers';

function bearer(token: string) {
  return { Authorization: `Bearer ${token}` };
}

describe('CRUD de Serviços (e2e)', () => {
  it('fluxo completo: cadastrar, listar, editar e excluir', async () => {
    const { token } = await getAdminToken();

    const create = await request(app).post('/servicos').set(bearer(token))
      .send({ nome: 'Lavagem Simples', descricao: 'externa', preco: 30, duracao_min: 30 });
    expect(create.status).toBe(201);
    const id = create.body.id;

    const list = await request(app).get('/servicos?page=1&limit=10').set(bearer(token));
    expect(list.status).toBe(200);
    expect(list.body).toHaveProperty('data');
    expect(list.body).toHaveProperty('total');
    expect(list.body).toHaveProperty('page', 1);

    const found = await request(app).get(`/servicos/${id}`).set(bearer(token));
    expect(found.status).toBe(200);
    expect(found.body.nome).toBe('Lavagem Simples');
    expect(found.body.preco).toBe(30);

    const updated = await request(app).put(`/servicos/${id}`).set(bearer(token))
      .send({ nome: 'Lavagem Completa', descricao: 'completa', preco: 50, duracao_min: 60 });
    expect(updated.status).toBe(200);

    const removed = await request(app).delete(`/servicos/${id}`).set(bearer(token));
    expect(removed.status).toBe(200);

    const gone = await request(app).get(`/servicos/${id}`).set(bearer(token));
    expect(gone.status).toBe(404);
  });

  it('401 sem token', async () => {
    const response = await request(app).get('/servicos');
    expect(response.status).toBe(401);
  });

  it('403 quando não-admin tenta criar', async () => {
    const { token } = await getUserToken();
    const response = await request(app).post('/servicos').set(bearer(token))
      .send({ nome: 'X', descricao: '', preco: 10, duracao_min: 30 });
    expect(response.status).toBe(403);
  });

  it('400 ao criar com dados inválidos', async () => {
    const { token } = await getAdminToken();
    const response = await request(app).post('/servicos').set(bearer(token))
      .send({ nome: '', descricao: '', preco: -1, duracao_min: 0 });
    expect(response.status).toBe(400);
  });

  it('404 ao editar serviço inexistente', async () => {
    const { token } = await getAdminToken();
    const response = await request(app).put('/servicos/99999999').set(bearer(token))
      .send({ nome: 'X', descricao: '', preco: 10, duracao_min: 30 });
    expect(response.status).toBe(404);
  });

  it('404 ao excluir serviço inexistente', async () => {
    const { token } = await getAdminToken();
    const response = await request(app).delete('/servicos/99999999').set(bearer(token));
    expect(response.status).toBe(404);
  });
});

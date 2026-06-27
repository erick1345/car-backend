import request from 'supertest';
import { app } from '../src/app';
import { getAdminToken, getUserToken } from './helpers';

function bearer(token: string) {
  return { Authorization: `Bearer ${token}` };
}

describe('CRUD de Produtos / estoque (e2e)', () => {
  it('fluxo completo: cadastrar, listar, editar e excluir', async () => {
    const { token } = await getAdminToken();

    const create = await request(app).post('/produtos').set(bearer(token))
      .send({ nome: 'Cera Automotiva', categoria: 'Estética', quantidade: 10, preco: 45.9 });
    expect(create.status).toBe(201);
    const id = create.body.id;

    const list = await request(app).get('/produtos').set(bearer(token));
    expect(list.status).toBe(200);
    expect(Array.isArray(list.body.data)).toBe(true);
    expect(list.body.total).toBeGreaterThanOrEqual(1);

    const found = await request(app).get(`/produtos/${id}`).set(bearer(token));
    expect(found.status).toBe(200);
    expect(found.body.quantidade).toBe(10);

    const updated = await request(app).put(`/produtos/${id}`).set(bearer(token))
      .send({ nome: 'Cera Premium', categoria: 'Estética', quantidade: 25, preco: 79.9 });
    expect(updated.status).toBe(200);

    const removed = await request(app).delete(`/produtos/${id}`).set(bearer(token));
    expect(removed.status).toBe(200);

    const gone = await request(app).get(`/produtos/${id}`).set(bearer(token));
    expect(gone.status).toBe(404);
  });

  it('401 sem token', async () => {
    const response = await request(app).get('/produtos');
    expect(response.status).toBe(401);
  });

  it('403 quando não-admin tenta criar', async () => {
    const { token } = await getUserToken();
    const response = await request(app).post('/produtos').set(bearer(token))
      .send({ nome: 'X', categoria: '', quantidade: 1, preco: 1 });
    expect(response.status).toBe(403);
  });

  it('400 ao criar com quantidade inválida', async () => {
    const { token } = await getAdminToken();
    const response = await request(app).post('/produtos').set(bearer(token))
      .send({ nome: 'X', categoria: '', quantidade: -5, preco: 1 });
    expect(response.status).toBe(400);
  });

  it('404 ao editar/excluir produto inexistente', async () => {
    const { token } = await getAdminToken();
    const edit = await request(app).put('/produtos/99999999').set(bearer(token))
      .send({ nome: 'X', categoria: '', quantidade: 1, preco: 1 });
    expect(edit.status).toBe(404);
    const del = await request(app).delete('/produtos/99999999').set(bearer(token));
    expect(del.status).toBe(404);
  });
});

import request from 'supertest';
import { app } from '../src/app';
import { getAdminToken, getUserToken, createServico, uniqueSlot } from './helpers';

function bearer(token: string) {
  return { Authorization: `Bearer ${token}` };
}

describe('CRUD de Agendamentos (e2e, relacionamento e dono)', () => {
  it('fluxo completo do cliente: cadastrar, listar, editar e excluir', async () => {
    const admin = await getAdminToken();
    const servicoId = await createServico(admin.token);
    const user = await getUserToken();
    const slot = uniqueSlot();

    const create = await request(app).post('/agendamentos').set(bearer(user.token))
      .send({ servico_id: servicoId, data_agendada: slot.data, horario: slot.horario });
    expect(create.status).toBe(201);
    const id = create.body.id;

    const list = await request(app).get('/agendamentos').set(bearer(user.token));
    expect(list.status).toBe(200);
    expect(list.body.data[0].servico_nome).toBeDefined();
    expect(list.body.data[0].usuario_nome).toBeDefined();

    const novo = uniqueSlot();
    const update = await request(app).put(`/agendamentos/${id}`).set(bearer(user.token))
      .send({ servico_id: servicoId, data_agendada: novo.data, horario: novo.horario, status: 'confirmado' });
    expect(update.status).toBe(200);

    const remove = await request(app).delete(`/agendamentos/${id}`).set(bearer(user.token));
    expect(remove.status).toBe(200);
  });

  it('400 ao agendar com serviço inexistente (relacionamento)', async () => {
    const user = await getUserToken();
    const slot = uniqueSlot();
    const response = await request(app).post('/agendamentos').set(bearer(user.token))
      .send({ servico_id: 99999999, data_agendada: slot.data, horario: slot.horario });
    expect(response.status).toBe(400);
  });

  it('409 ao reservar o mesmo horário duas vezes (trava de slot)', async () => {
    const admin = await getAdminToken();
    const servicoId = await createServico(admin.token);
    const user = await getUserToken();
    const slot = uniqueSlot();
    const payload = { servico_id: servicoId, data_agendada: slot.data, horario: slot.horario };

    const first = await request(app).post('/agendamentos').set(bearer(user.token)).send(payload);
    expect(first.status).toBe(201);
    const second = await request(app).post('/agendamentos').set(bearer(user.token)).send(payload);
    expect(second.status).toBe(409);
  });

  it('403 ao acessar agendamento de outro usuário', async () => {
    const admin = await getAdminToken();
    const servicoId = await createServico(admin.token);
    const dono = await getUserToken();
    const outro = await getUserToken();
    const slot = uniqueSlot();

    const create = await request(app).post('/agendamentos').set(bearer(dono.token))
      .send({ servico_id: servicoId, data_agendada: slot.data, horario: slot.horario });
    const response = await request(app).get(`/agendamentos/${create.body.id}`).set(bearer(outro.token));
    expect(response.status).toBe(403);
  });

  it('cliente novo lista apenas os próprios (vazio)', async () => {
    const user = await getUserToken();
    const response = await request(app).get('/agendamentos').set(bearer(user.token));
    expect(response.status).toBe(200);
    expect(response.body.total).toBe(0);
  });

  it('401 sem token', async () => {
    const response = await request(app).get('/agendamentos');
    expect(response.status).toBe(401);
  });
});

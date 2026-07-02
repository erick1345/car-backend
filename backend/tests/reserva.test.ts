import request from 'supertest';
import { app } from '../src/app';

interface Slot { horario: string; disponivel: boolean; }

const SLOTS = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

// Base única por execução: o banco persiste entre runs, então datas fixas
// colidiriam (UNIQUE data+horario). RUN muda a cada segundo → datas novas.
const RUN = Math.floor(Date.now() / 1000) % 5000;
function futureDate(bucket: number): string {
  const d = new Date();
  d.setDate(d.getDate() + 30 + RUN + bucket);
  return d.toISOString().slice(0, 10);
}

describe('Reservas (agendamento público de lavagem)', () => {
  it('400 ao consultar disponibilidade de data passada', async () => {
    const res = await request(app).get('/reservas/disponibilidade').query({ data: '2020-01-01' });
    expect(res.status).toBe(400);
  });

  it('lista os slots de uma data futura', async () => {
    const res = await request(app).get('/reservas/disponibilidade').query({ data: futureDate(400) });
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.slots)).toBe(true);
    expect(res.body.slots[0]).toHaveProperty('disponivel');
  });

  it('cria reserva, trava o slot, bloqueia duplicata e confirma pagamento', async () => {
    const data = futureDate(500);
    const payload = { cliente_nome: 'Fulano', cliente_telefone: '16999999999', servico: 'Lavagem', data_agendada: data, horario: '10:00' };

    const criar = await request(app).post('/reservas').send(payload);
    expect(criar.status).toBe(201);
    expect(criar.body).toHaveProperty('id');

    const disp = await request(app).get('/reservas/disponibilidade').query({ data });
    const slot10 = (disp.body.slots as Slot[]).find((s) => s.horario === '10:00');
    expect(slot10?.disponivel).toBe(false);

    const dup = await request(app).post('/reservas').send({ ...payload, cliente_nome: 'Outro' });
    expect(dup.status).toBe(409);

    const pagar = await request(app).post(`/reservas/${criar.body.id}/pagar`);
    expect(pagar.status).toBe(200);
    expect(pagar.body.status).toBe('pago');
  });

  it('400 ao criar reserva em data passada', async () => {
    const res = await request(app).post('/reservas').send({
      cliente_nome: 'X', cliente_telefone: '169', servico: '', data_agendada: '2020-05-05', horario: '10:00'
    });
    expect(res.status).toBe(400);
  });

  it('dia lotado: bloqueia novas reservas naquele dia', async () => {
    const data = futureDate(600);
    for (const horario of SLOTS) {
      await request(app).post('/reservas').send({ cliente_nome: 'Lot', cliente_telefone: '169', servico: '', data_agendada: data, horario });
    }
    const disp = await request(app).get('/reservas/disponibilidade').query({ data });
    expect(disp.body.lotado).toBe(true);

    const nova = await request(app).post('/reservas').send({ cliente_nome: 'Tarde', cliente_telefone: '169', servico: '', data_agendada: data, horario: '08:00' });
    expect(nova.status).toBe(409);
  });
});

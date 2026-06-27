import request from 'supertest';
import { app } from '../src/app';
import { Database } from '../src/database/Database';

export function uniqueEmail(prefix = 'teste'): string {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 10000)}@email.com`;
}

function calculateCpfDigit(base: number[]): number {
  const factor = base.length + 1;
  const total = base.reduce((sum, num, index) => sum + num * (factor - index), 0);
  const remainder = (total * 10) % 11;
  return remainder === 10 ? 0 : remainder;
}

export function uniqueCpf(): string {
  const base = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
  const digit1 = calculateCpfDigit(base);
  const digit2 = calculateCpfDigit([...base, digit1]);
  return [...base, digit1, digit2].join('');
}

export function buildUserPayload(overrides: Record<string, unknown> = {}) {
  return {
    nome: 'Usuário Teste',
    email: uniqueEmail(),
    cpf: uniqueCpf(),
    senha: '12345678',
    ...overrides
  };
}

export async function registerUser(overrides: Record<string, unknown> = {}) {
  const payload = buildUserPayload(overrides);
  const response = await request(app).post('/register').send(payload);
  return { response, payload };
}

export async function getUserToken(overrides: Record<string, unknown> = {}) {
  const { payload } = await registerUser(overrides);
  const login = await request(app).post('/login').send({
    email: payload.email,
    senha: payload.senha
  });
  return { token: login.body.token as string, user: login.body.user, payload };
}

export async function getAdminToken() {
  const { payload } = await registerUser({ email: uniqueEmail('admin') });
  await Database.getConnection().execute(
    `UPDATE usuarios SET nivel_acesso = 'admin' WHERE email = ?`,
    [payload.email]
  );
  const login = await request(app).post('/login').send({
    email: payload.email,
    senha: payload.senha
  });
  return { token: login.body.token as string, user: login.body.user, payload };
}

let slotSeed = 0;

// Gera data/horário únicos para não colidir com a trava UNIQUE(data, horario).
export function uniqueSlot(): { data: string; horario: string } {
  slotSeed++;
  const year = 2030 + Math.floor(Math.random() * 60);
  const month = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
  const day = String(1 + Math.floor(Math.random() * 28)).padStart(2, '0');
  const s = String(slotSeed % 60).padStart(2, '0');
  const h = String(Math.floor(Math.random() * 24)).padStart(2, '0');
  const m = String(Math.floor(Math.random() * 60)).padStart(2, '0');
  return { data: `${year}-${month}-${day}`, horario: `${h}:${m}:${s}` };
}

export async function createServico(token: string): Promise<number> {
  const response = await request(app)
    .post('/servicos')
    .set('Authorization', `Bearer ${token}`)
    .send({ nome: 'Lavagem', descricao: '', preco: 25, duracao_min: 30 });
  return response.body.id as number;
}

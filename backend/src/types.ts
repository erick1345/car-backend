// Tipos do backend. Espelhados em shared/globalTypes.ts (types globais
// usados também pelo frontend). Mantidos locais para o backend ser
// autocontido na imagem Docker (o contexto de build é apenas ./backend).

export type NivelAcesso = 'admin' | 'cliente';

export interface IUser {
  id?: number;
  nome: string;
  email: string;
  cpf: string;
  senha?: string;
  nivel_acesso?: NivelAcesso;
}

export interface PublicUser {
  id: number;
  nome: string;
  email: string;
  cpf: string;
  nivel_acesso: NivelAcesso;
}

export interface RegisterDTO {
  nome: string;
  email: string;
  cpf: string;
  senha: string;
}

export interface LoginDTO {
  email: string;
  senha: string;
}

export interface UpdateProfileDTO {
  nome: string;
  cpf: string;
  senha: string;
  email?: string;
}

export interface AuthResponse {
  user: PublicUser;
  token: string;
}

// ---------- Serviços ----------
export interface IServico {
  id?: number;
  nome: string;
  descricao: string;
  preco: number;
  duracao_min: number;
}

// ---------- Produtos (estoque) ----------
export interface IProduto {
  id?: number;
  nome: string;
  categoria: string;
  quantidade: number;
  preco: number;
}

// ---------- Agendamentos ----------
export type AgendamentoStatus = 'pendente' | 'confirmado' | 'cancelado';

export interface CreateAgendamentoDTO {
  servico_id: number;
  data_agendada: string;
  horario: string;
}

export interface UpdateAgendamentoDTO extends CreateAgendamentoDTO {
  status: AgendamentoStatus;
}

export interface IAgendamento {
  id?: number;
  usuario_id: number;
  servico_id: number;
  data_agendada: string;
  horario: string;
  status: AgendamentoStatus;
}

// Agendamento com dados das tabelas relacionadas (join).
export interface AgendamentoView extends IAgendamento {
  servico_nome: string;
  usuario_nome: string;
}

// ---------- Reservas (agendamento público de lavagem) ----------
export type ReservaStatus = 'pendente' | 'pago' | 'cancelado';

export interface CreateReservaDTO {
  cliente_nome: string;
  cliente_telefone: string;
  servico: string;
  data_agendada: string;
  horario: string;
}

export interface IReserva extends CreateReservaDTO {
  id?: number;
  status: ReservaStatus;
}

export interface SlotDisponivel {
  horario: string;
  disponivel: boolean;
}

export interface Disponibilidade {
  data: string;
  slots: SlotDisponivel[];
  lotado: boolean;
}

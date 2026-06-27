import {
  IAgendamento,
  AgendamentoView,
  CreateAgendamentoDTO,
  UpdateAgendamentoDTO
} from '../types';
import { AgendamentoRepository } from '../repositories/AgendamentoRepository';
import { ServicoRepository } from '../repositories/ServicoRepository';
import { Pagination, Paginated } from '../utils/pagination';

export interface AccessContext {
  userId: number;
  isAdmin: boolean;
}

export type AccessError = 'not_found' | 'forbidden';
export type BusinessError = 'servico_not_found' | 'slot_taken';

export type CreateResult =
  | { ok: true; id: number }
  | { ok: false; reason: BusinessError };

export type MutationResult =
  | { ok: true }
  | { ok: false; reason: AccessError | BusinessError };

export type FetchResult =
  | { ok: true; agendamento: AgendamentoView }
  | { ok: false; reason: AccessError };

function isDupEntry(err: unknown): boolean {
  return (err as { code?: string }).code === 'ER_DUP_ENTRY';
}

export class AgendamentoService {
  constructor(
    private agendamentoRepository: AgendamentoRepository,
    private servicoRepository: ServicoRepository
  ) {}

  private canAccess(agendamento: IAgendamento, access: AccessContext): boolean {
    return access.isAdmin || agendamento.usuario_id === access.userId;
  }

  async create(userId: number, dto: CreateAgendamentoDTO): Promise<CreateResult> {
    const servico = await this.servicoRepository.findById(dto.servico_id);
    if (!servico) return { ok: false, reason: 'servico_not_found' };
    try {
      const id = await this.agendamentoRepository.create({ ...dto, usuario_id: userId, status: 'pendente' });
      return { ok: true, id };
    } catch (err) {
      if (isDupEntry(err)) return { ok: false, reason: 'slot_taken' };
      throw err;
    }
  }

  async list(access: AccessContext, p: Pagination): Promise<Paginated<AgendamentoView>> {
    if (access.isAdmin) return this.agendamentoRepository.listAll(p);
    return this.agendamentoRepository.listByUser(access.userId, p);
  }

  async getById(id: number, access: AccessContext): Promise<FetchResult> {
    const agendamento = await this.agendamentoRepository.findById(id);
    if (!agendamento) return { ok: false, reason: 'not_found' };
    if (!this.canAccess(agendamento, access)) return { ok: false, reason: 'forbidden' };
    return { ok: true, agendamento };
  }

  async update(id: number, access: AccessContext, dto: UpdateAgendamentoDTO): Promise<MutationResult> {
    const existing = await this.agendamentoRepository.findById(id);
    if (!existing) return { ok: false, reason: 'not_found' };
    if (!this.canAccess(existing, access)) return { ok: false, reason: 'forbidden' };
    const servico = await this.servicoRepository.findById(dto.servico_id);
    if (!servico) return { ok: false, reason: 'servico_not_found' };
    return this.persistUpdate(id, dto);
  }

  async remove(id: number, access: AccessContext): Promise<MutationResult> {
    const existing = await this.agendamentoRepository.findById(id);
    if (!existing) return { ok: false, reason: 'not_found' };
    if (!this.canAccess(existing, access)) return { ok: false, reason: 'forbidden' };
    await this.agendamentoRepository.delete(id);
    return { ok: true };
  }

  private async persistUpdate(id: number, dto: UpdateAgendamentoDTO): Promise<MutationResult> {
    try {
      await this.agendamentoRepository.update(id, dto);
      return { ok: true };
    } catch (err) {
      if (isDupEntry(err)) return { ok: false, reason: 'slot_taken' };
      throw err;
    }
  }
}

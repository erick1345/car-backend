import { CreateAgendamentoDTO, UpdateAgendamentoDTO, AgendamentoStatus } from '../types';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^\d{2}:\d{2}(:\d{2})?$/;
const STATUSES: AgendamentoStatus[] = ['pendente', 'confirmado', 'cancelado'];

export class AgendamentoValidator {
  static validate(dto: CreateAgendamentoDTO): string | null {
    if (!dto.servico_id) return 'Serviço é obrigatório';
    if (!dto.data_agendada || !DATE_REGEX.test(dto.data_agendada)) return 'Data inválida (use AAAA-MM-DD)';
    if (!dto.horario || !TIME_REGEX.test(dto.horario)) return 'Horário inválido (use HH:MM)';
    return null;
  }

  static validateUpdate(dto: UpdateAgendamentoDTO): string | null {
    const base = this.validate(dto);
    if (base) return base;
    if (!STATUSES.includes(dto.status)) return 'Status inválido';
    return null;
  }
}

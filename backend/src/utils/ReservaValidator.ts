import { CreateReservaDTO } from '../types';
import { SLOTS } from './slots';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export class ReservaValidator {
  static hojeISO(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  static validateData(data: string): string | null {
    if (!data || !DATE_REGEX.test(data)) return 'Data inválida (use AAAA-MM-DD)';
    if (data < this.hojeISO()) return 'Não é possível agendar em uma data que já passou';
    return null;
  }

  static validate(dto: CreateReservaDTO): string | null {
    if (!dto.cliente_nome || !dto.cliente_nome.trim()) return 'Informe seu nome';
    if (!dto.cliente_telefone || !dto.cliente_telefone.trim()) return 'Informe seu telefone';
    const erroData = this.validateData(dto.data_agendada);
    if (erroData) return erroData;
    if (!SLOTS.includes(dto.horario)) return 'Horário inválido';
    return null;
  }
}

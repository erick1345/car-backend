import { CreateReservaDTO, Disponibilidade } from '../types';
import { ReservaRepository } from '../repositories/ReservaRepository';
import { ReservaValidator } from '../utils/ReservaValidator';
import { SLOTS } from '../utils/slots';

export type CriarResult =
  | { ok: true; id: number }
  | { ok: false; reason: 'invalido' | 'slot_taken'; message: string };

function isDupEntry(err: unknown): boolean {
  return (err as { code?: string }).code === 'ER_DUP_ENTRY';
}

export class ReservaService {
  constructor(private reservaRepository: ReservaRepository) {}

  // Retorna null se a data for inválida/passada (rota responde 400).
  async disponibilidade(data: string): Promise<Disponibilidade | null> {
    if (ReservaValidator.validateData(data)) return null;
    const ocupados = await this.reservaRepository.horariosOcupados(data);
    const slots = SLOTS.map((h) => ({ horario: h, disponivel: !ocupados.includes(h) }));
    return { data, slots, lotado: slots.every((s) => !s.disponivel) };
  }

  async criar(dto: CreateReservaDTO): Promise<CriarResult> {
    const erro = ReservaValidator.validate(dto);
    if (erro) return { ok: false, reason: 'invalido', message: erro };
    try {
      const id = await this.reservaRepository.create({ ...dto, servico: dto.servico ?? '', status: 'pendente' });
      return { ok: true, id };
    } catch (err) {
      if (isDupEntry(err)) {
        return { ok: false, reason: 'slot_taken', message: 'Esse horário acabou de ser reservado. Escolha outro.' };
      }
      throw err;
    }
  }

  async pagar(id: number): Promise<boolean> {
    const reserva = await this.reservaRepository.findById(id);
    if (!reserva) return false;
    await this.reservaRepository.markPaid(id);
    return true;
  }
}

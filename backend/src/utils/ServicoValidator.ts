import { IServico } from '../types';

export class ServicoValidator {
  static validate(dto: IServico): string | null {
    if (!dto.nome || !dto.nome.trim()) return 'Nome é obrigatório';
    if (typeof dto.preco !== 'number' || dto.preco < 0) return 'Preço inválido';
    if (typeof dto.duracao_min !== 'number' || dto.duracao_min <= 0) return 'Duração inválida';
    return null;
  }
}

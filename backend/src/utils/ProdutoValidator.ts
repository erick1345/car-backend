import { IProduto } from '../types';

export class ProdutoValidator {
  static validate(dto: IProduto): string | null {
    if (!dto.nome || !dto.nome.trim()) return 'Nome é obrigatório';
    if (typeof dto.quantidade !== 'number' || dto.quantidade < 0) return 'Quantidade inválida';
    if (typeof dto.preco !== 'number' || dto.preco < 0) return 'Preço inválido';
    return null;
  }
}

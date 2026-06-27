import { RegisterDTO, UpdateProfileDTO } from '../types';
import { Validators } from './Validators';
import { CpfValidator } from './CpfValidator';

const WEAK_PASSWORD = 'A senha deve ter no mínimo 8 caracteres e 1 número';

export class UserValidator {
  static validateRegister(dto: RegisterDTO): string | null {
    if (!dto.nome || !dto.email || !dto.cpf || !dto.senha) return 'Todos os campos são obrigatórios';
    if (!Validators.isEmailValid(dto.email)) return 'Email inválido';
    if (!CpfValidator.isValid(dto.cpf)) return 'CPF inválido';
    if (!Validators.isPasswordStrong(dto.senha)) return WEAK_PASSWORD;
    return null;
  }

  static validateProfileUpdate(dto: UpdateProfileDTO): string | null {
    if (!dto.nome || !dto.cpf || !dto.senha) return 'Todos os campos são obrigatórios';
    if (!CpfValidator.isValid(dto.cpf)) return 'CPF inválido';
    if (!Validators.isPasswordStrong(dto.senha)) return WEAK_PASSWORD;
    return null;
  }
}

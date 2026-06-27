import { RegisterDTO, UpdateProfileDTO, PublicUser } from '../types';
import { UserRepository } from '../repositories/UserRepository';
import { AuthService } from './AuthService';
import { User } from '../entities/User';

export type UpdateResult =
  | { ok: true; user: PublicUser }
  | { ok: false; reason: 'not_found' | 'email_change' };

export class UserService {
  constructor(
    private userRepository: UserRepository,
    private authService: AuthService
  ) {}

  async register(dto: RegisterDTO): Promise<boolean> {
    const exists = await this.userRepository.findByEmail(dto.email);
    if (exists) return false;
    const senha = await this.authService.hashPassword(dto.senha);
    const cpf = dto.cpf.replace(/\D/g, '');
    const user = new User({ nome: dto.nome, email: dto.email, cpf, senha });
    await this.userRepository.create(user);
    return true;
  }

  async updateOwnProfile(id: number, dto: UpdateProfileDTO): Promise<UpdateResult> {
    const current = await this.userRepository.findByIdWithPassword(id);
    if (!current) return { ok: false, reason: 'not_found' };
    if (dto.email && dto.email !== current.email) return { ok: false, reason: 'email_change' };
    const senha = await this.authService.hashPassword(dto.senha);
    const cpf = dto.cpf.replace(/\D/g, '');
    await this.userRepository.updateProfile(id, { nome: dto.nome, cpf, senha });
    return { ok: true, user: (await this.userRepository.findById(id))! };
  }
}

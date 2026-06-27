import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { IUser, PublicUser, AuthResponse } from '../types';
import { UserRepository } from '../repositories/UserRepository';

export class AuthService {
  private static SECRET = process.env.JWT_SECRET || 'default_secret';

  constructor(private userRepository: UserRepository) {}

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  async login(email: string, senha: string): Promise<AuthResponse | null> {
    const user = await this.userRepository.findByEmail(email);
    if (!user || !user.senha) return null;
    const match = await bcrypt.compare(senha, user.senha);
    if (!match) return null;
    return { user: this.toPublicUser(user), token: this.generateToken(user) };
  }

  private generateToken(user: IUser): string {
    const payload = { id: user.id, email: user.email, nivel_acesso: user.nivel_acesso };
    return jwt.sign(payload, AuthService.SECRET, { expiresIn: '1d' });
  }

  private toPublicUser(user: IUser): PublicUser {
    const { id, nome, email, cpf, nivel_acesso } = user;
    return { id: id!, nome, email, cpf, nivel_acesso: nivel_acesso ?? 'cliente' };
  }
}

import { IUser, NivelAcesso } from '../types';

export class User implements IUser {
  id?: number;
  nome: string;
  email: string;
  cpf: string;
  senha?: string;
  nivel_acesso?: NivelAcesso;

  constructor(data: IUser) {
    this.id = data.id;
    this.nome = data.nome;
    this.email = data.email;
    this.cpf = data.cpf;
    this.senha = data.senha;
    this.nivel_acesso = data.nivel_acesso ?? 'cliente';
  }
}

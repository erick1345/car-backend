import { Database } from '../database/Database';
import { IUser, PublicUser } from '../types';
import { RowDataPacket } from 'mysql2';

export interface ProfileUpdate {
  nome: string;
  cpf: string;
  senha: string;
}

export class UserRepository {
  private db = Database.getConnection();

  async create(user: IUser): Promise<void> {
    const sql = `INSERT INTO usuarios (nome, email, cpf, senha, nivel_acesso) VALUES (?, ?, ?, ?, ?)`;
    const values = [user.nome, user.email, user.cpf, user.senha ?? '', user.nivel_acesso ?? 'cliente'];
    await this.db.execute(sql, values);
  }

  async findByEmail(email: string): Promise<IUser | null> {
    const sql = `SELECT id, nome, email, cpf, senha, nivel_acesso FROM usuarios WHERE email = ?`;
    const [rows] = await this.db.execute<RowDataPacket[]>(sql, [email]);
    return rows.length ? (rows[0] as IUser) : null;
  }

  async findById(id: number): Promise<PublicUser | null> {
    const sql = `SELECT id, nome, email, cpf, nivel_acesso FROM usuarios WHERE id = ?`;
    const [rows] = await this.db.execute<RowDataPacket[]>(sql, [id]);
    return rows.length ? (rows[0] as PublicUser) : null;
  }

  async findByIdWithPassword(id: number): Promise<IUser | null> {
    const sql = `SELECT id, nome, email, cpf, senha, nivel_acesso FROM usuarios WHERE id = ?`;
    const [rows] = await this.db.execute<RowDataPacket[]>(sql, [id]);
    return rows.length ? (rows[0] as IUser) : null;
  }

  async updateProfile(id: number, data: ProfileUpdate): Promise<void> {
    const sql = `UPDATE usuarios SET nome = ?, cpf = ?, senha = ? WHERE id = ?`;
    await this.db.execute(sql, [data.nome, data.cpf, data.senha, id]);
  }
}

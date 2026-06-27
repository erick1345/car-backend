import { Database } from '../database/Database';
import { IServico } from '../types';
import { Pagination, Paginated } from '../utils/pagination';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export class ServicoRepository {
  private db = Database.getConnection();

  async create(dto: IServico): Promise<number> {
    const sql = `INSERT INTO servicos (nome, descricao, preco, duracao_min) VALUES (?, ?, ?, ?)`;
    const [result] = await this.db.execute<ResultSetHeader>(sql, [dto.nome, dto.descricao ?? '', dto.preco, dto.duracao_min]);
    return result.insertId;
  }

  async listAll(p: Pagination): Promise<Paginated<IServico>> {
    const sql = `SELECT id, nome, descricao, preco, duracao_min FROM servicos ORDER BY id DESC LIMIT ${p.limit} OFFSET ${p.offset}`;
    const [rows] = await this.db.query<RowDataPacket[]>(sql);
    const [count] = await this.db.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM servicos`);
    return { data: rows as IServico[], total: Number(count[0].total), page: p.page, limit: p.limit };
  }

  async findById(id: number): Promise<IServico | null> {
    const sql = `SELECT id, nome, descricao, preco, duracao_min FROM servicos WHERE id = ?`;
    const [rows] = await this.db.execute<RowDataPacket[]>(sql, [id]);
    return rows.length ? (rows[0] as IServico) : null;
  }

  async update(id: number, dto: IServico): Promise<boolean> {
    const sql = `UPDATE servicos SET nome = ?, descricao = ?, preco = ?, duracao_min = ? WHERE id = ?`;
    const [result] = await this.db.execute<ResultSetHeader>(sql, [dto.nome, dto.descricao ?? '', dto.preco, dto.duracao_min, id]);
    return result.affectedRows > 0;
  }

  async delete(id: number): Promise<boolean> {
    const [result] = await this.db.execute<ResultSetHeader>(`DELETE FROM servicos WHERE id = ?`, [id]);
    return result.affectedRows > 0;
  }
}

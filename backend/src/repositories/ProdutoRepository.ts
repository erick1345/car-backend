import { Database } from '../database/Database';
import { IProduto } from '../types';
import { Pagination, Paginated } from '../utils/pagination';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export class ProdutoRepository {
  private db = Database.getConnection();

  async create(dto: IProduto): Promise<number> {
    const sql = `INSERT INTO produtos (nome, categoria, quantidade, preco) VALUES (?, ?, ?, ?)`;
    const [result] = await this.db.execute<ResultSetHeader>(sql, [dto.nome, dto.categoria ?? '', dto.quantidade, dto.preco]);
    return result.insertId;
  }

  async listAll(p: Pagination): Promise<Paginated<IProduto>> {
    const sql = `SELECT id, nome, categoria, quantidade, preco FROM produtos ORDER BY id DESC LIMIT ${p.limit} OFFSET ${p.offset}`;
    const [rows] = await this.db.query<RowDataPacket[]>(sql);
    const [count] = await this.db.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM produtos`);
    return { data: rows as IProduto[], total: Number(count[0].total), page: p.page, limit: p.limit };
  }

  async findById(id: number): Promise<IProduto | null> {
    const sql = `SELECT id, nome, categoria, quantidade, preco FROM produtos WHERE id = ?`;
    const [rows] = await this.db.execute<RowDataPacket[]>(sql, [id]);
    return rows.length ? (rows[0] as IProduto) : null;
  }

  async update(id: number, dto: IProduto): Promise<boolean> {
    const sql = `UPDATE produtos SET nome = ?, categoria = ?, quantidade = ?, preco = ? WHERE id = ?`;
    const [result] = await this.db.execute<ResultSetHeader>(sql, [dto.nome, dto.categoria ?? '', dto.quantidade, dto.preco, id]);
    return result.affectedRows > 0;
  }

  async delete(id: number): Promise<boolean> {
    const [result] = await this.db.execute<ResultSetHeader>(`DELETE FROM produtos WHERE id = ?`, [id]);
    return result.affectedRows > 0;
  }
}

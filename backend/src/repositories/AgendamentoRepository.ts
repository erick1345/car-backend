import { Database } from '../database/Database';
import { IAgendamento, AgendamentoView, UpdateAgendamentoDTO } from '../types';
import { Pagination, Paginated } from '../utils/pagination';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

const VIEW_SELECT = `
  SELECT a.id, a.usuario_id, a.servico_id, a.data_agendada, a.horario, a.status,
         s.nome AS servico_nome, u.nome AS usuario_nome
  FROM agendamentos a
  JOIN servicos s ON s.id = a.servico_id
  JOIN usuarios u ON u.id = a.usuario_id`;

export class AgendamentoRepository {
  private db = Database.getConnection();

  async create(data: IAgendamento): Promise<number> {
    const sql = `INSERT INTO agendamentos (usuario_id, servico_id, data_agendada, horario, status) VALUES (?, ?, ?, ?, ?)`;
    const values = [data.usuario_id, data.servico_id, data.data_agendada, data.horario, data.status];
    const [result] = await this.db.execute<ResultSetHeader>(sql, values);
    return result.insertId;
  }

  async listAll(p: Pagination): Promise<Paginated<AgendamentoView>> {
    const sql = `${VIEW_SELECT} ORDER BY a.id DESC LIMIT ${p.limit} OFFSET ${p.offset}`;
    const [rows] = await this.db.query<RowDataPacket[]>(sql);
    const [count] = await this.db.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM agendamentos`);
    return { data: rows as AgendamentoView[], total: Number(count[0].total), page: p.page, limit: p.limit };
  }

  async listByUser(userId: number, p: Pagination): Promise<Paginated<AgendamentoView>> {
    const sql = `${VIEW_SELECT} WHERE a.usuario_id = ? ORDER BY a.id DESC LIMIT ${p.limit} OFFSET ${p.offset}`;
    const [rows] = await this.db.query<RowDataPacket[]>(sql, [userId]);
    const [count] = await this.db.query<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM agendamentos WHERE usuario_id = ?`, [userId]);
    return { data: rows as AgendamentoView[], total: Number(count[0].total), page: p.page, limit: p.limit };
  }

  async findById(id: number): Promise<AgendamentoView | null> {
    const [rows] = await this.db.execute<RowDataPacket[]>(`${VIEW_SELECT} WHERE a.id = ?`, [id]);
    return rows.length ? (rows[0] as AgendamentoView) : null;
  }

  async update(id: number, dto: UpdateAgendamentoDTO): Promise<boolean> {
    const sql = `UPDATE agendamentos SET servico_id = ?, data_agendada = ?, horario = ?, status = ? WHERE id = ?`;
    const [result] = await this.db.execute<ResultSetHeader>(sql, [dto.servico_id, dto.data_agendada, dto.horario, dto.status, id]);
    return result.affectedRows > 0;
  }

  async delete(id: number): Promise<boolean> {
    const [result] = await this.db.execute<ResultSetHeader>(`DELETE FROM agendamentos WHERE id = ?`, [id]);
    return result.affectedRows > 0;
  }
}

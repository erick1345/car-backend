import { Database } from '../database/Database';
import { IReserva } from '../types';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export class ReservaRepository {
  private db = Database.getConnection();

  async create(dto: IReserva): Promise<number> {
    const sql = `INSERT INTO reservas (cliente_nome, cliente_telefone, servico, data_agendada, horario, status)
                 VALUES (?, ?, ?, ?, ?, ?)`;
    const values = [dto.cliente_nome, dto.cliente_telefone, dto.servico ?? '', dto.data_agendada, dto.horario, dto.status];
    const [result] = await this.db.execute<ResultSetHeader>(sql, values);
    return result.insertId;
  }

  // Horários já ocupados (pendente ou pago) numa data — 'HH:MM'.
  async horariosOcupados(data: string): Promise<string[]> {
    const sql = `SELECT TIME_FORMAT(horario, '%H:%i') AS h
                 FROM reservas WHERE data_agendada = ? AND status <> 'cancelado'`;
    const [rows] = await this.db.execute<RowDataPacket[]>(sql, [data]);
    return rows.map((r) => r.h as string);
  }

  async findById(id: number): Promise<IReserva | null> {
    const sql = `SELECT id, cliente_nome, cliente_telefone, servico,
                        DATE_FORMAT(data_agendada, '%Y-%m-%d') AS data_agendada,
                        TIME_FORMAT(horario, '%H:%i') AS horario, status
                 FROM reservas WHERE id = ?`;
    const [rows] = await this.db.execute<RowDataPacket[]>(sql, [id]);
    return rows.length ? (rows[0] as IReserva) : null;
  }

  async markPaid(id: number): Promise<boolean> {
    const [result] = await this.db.execute<ResultSetHeader>(
      `UPDATE reservas SET status = 'pago' WHERE id = ?`, [id]
    );
    return result.affectedRows > 0;
  }
}

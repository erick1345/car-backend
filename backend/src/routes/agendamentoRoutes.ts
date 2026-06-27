import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { getPagination } from '../utils/pagination';
import { AgendamentoRepository } from '../repositories/AgendamentoRepository';
import { ServicoRepository } from '../repositories/ServicoRepository';
import {
  AgendamentoService,
  AccessContext,
  AccessError,
  BusinessError
} from '../services/AgendamentoService';
import { AgendamentoValidator } from '../utils/AgendamentoValidator';
import { CreateAgendamentoDTO, UpdateAgendamentoDTO } from '../types';

const router = Router();
const service = new AgendamentoService(new AgendamentoRepository(), new ServicoRepository());

function access(req: Request): AccessContext {
  return { userId: req.user!.id, isAdmin: req.user!.nivel_acesso === 'admin' };
}

const ERROR_MAP: Record<AccessError | BusinessError, { status: number; message: string }> = {
  not_found: { status: 404, message: 'Agendamento não encontrado' },
  forbidden: { status: 403, message: 'Acesso negado' },
  servico_not_found: { status: 400, message: 'Serviço não encontrado' },
  slot_taken: { status: 409, message: 'Horário já reservado' }
};

function fail(res: Response, reason: AccessError | BusinessError): Response {
  const { status, message } = ERROR_MAP[reason];
  return res.status(status).json({ message });
}

router.get('/', authMiddleware, async (req: Request, res: Response) => {
  return res.json(await service.list(access(req), getPagination(req.query)));
});

router.get('/:id', authMiddleware, async (req: Request, res: Response) => {
  const result = await service.getById(Number(req.params.id), access(req));
  if (!result.ok) return fail(res, result.reason);
  return res.json(result.agendamento);
});

router.post('/', authMiddleware, async (req: Request, res: Response) => {
  const dto = req.body as CreateAgendamentoDTO;
  const error = AgendamentoValidator.validate(dto);
  if (error) return res.status(400).json({ message: error });
  const result = await service.create(req.user!.id, dto);
  if (!result.ok) return fail(res, result.reason);
  return res.status(201).json({ id: result.id });
});

router.put('/:id', authMiddleware, async (req: Request, res: Response) => {
  const dto = req.body as UpdateAgendamentoDTO;
  const error = AgendamentoValidator.validateUpdate(dto);
  if (error) return res.status(400).json({ message: error });
  const result = await service.update(Number(req.params.id), access(req), dto);
  if (!result.ok) return fail(res, result.reason);
  return res.json({ message: 'Agendamento atualizado' });
});

router.delete('/:id', authMiddleware, async (req: Request, res: Response) => {
  const result = await service.remove(Number(req.params.id), access(req));
  if (!result.ok) return fail(res, result.reason);
  return res.json({ message: 'Agendamento removido' });
});

export default router;

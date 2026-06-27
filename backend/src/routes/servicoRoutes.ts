import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';
import { ServicoRepository } from '../repositories/ServicoRepository';
import { ServicoValidator } from '../utils/ServicoValidator';
import { getPagination } from '../utils/pagination';
import { IServico } from '../types';

const router = Router();
const servicoRepository = new ServicoRepository();

router.get('/', authMiddleware, async (req: Request, res: Response) => {
  return res.json(await servicoRepository.listAll(getPagination(req.query)));
});

router.get('/:id', authMiddleware, async (req: Request, res: Response) => {
  const servico = await servicoRepository.findById(Number(req.params.id));
  if (!servico) return res.status(404).json({ message: 'Serviço não encontrado' });
  return res.json(servico);
});

router.post('/', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  const dto = req.body as IServico;
  const error = ServicoValidator.validate(dto);
  if (error) return res.status(400).json({ message: error });
  const id = await servicoRepository.create(dto);
  return res.status(201).json({ id, ...dto });
});

router.put('/:id', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  const dto = req.body as IServico;
  const error = ServicoValidator.validate(dto);
  if (error) return res.status(400).json({ message: error });
  const updated = await servicoRepository.update(Number(req.params.id), dto);
  if (!updated) return res.status(404).json({ message: 'Serviço não encontrado' });
  return res.json({ message: 'Serviço atualizado' });
});

router.delete('/:id', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  const deleted = await servicoRepository.delete(Number(req.params.id));
  if (!deleted) return res.status(404).json({ message: 'Serviço não encontrado' });
  return res.json({ message: 'Serviço removido' });
});

export default router;

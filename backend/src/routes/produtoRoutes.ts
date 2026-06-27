import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { adminMiddleware } from '../middleware/admin';
import { ProdutoRepository } from '../repositories/ProdutoRepository';
import { ProdutoValidator } from '../utils/ProdutoValidator';
import { getPagination } from '../utils/pagination';
import { IProduto } from '../types';

const router = Router();
const produtoRepository = new ProdutoRepository();

router.get('/', authMiddleware, async (req: Request, res: Response) => {
  return res.json(await produtoRepository.listAll(getPagination(req.query)));
});

router.get('/:id', authMiddleware, async (req: Request, res: Response) => {
  const produto = await produtoRepository.findById(Number(req.params.id));
  if (!produto) return res.status(404).json({ message: 'Produto não encontrado' });
  return res.json(produto);
});

router.post('/', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  const dto = req.body as IProduto;
  const error = ProdutoValidator.validate(dto);
  if (error) return res.status(400).json({ message: error });
  const id = await produtoRepository.create(dto);
  return res.status(201).json({ id, ...dto });
});

router.put('/:id', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  const dto = req.body as IProduto;
  const error = ProdutoValidator.validate(dto);
  if (error) return res.status(400).json({ message: error });
  const updated = await produtoRepository.update(Number(req.params.id), dto);
  if (!updated) return res.status(404).json({ message: 'Produto não encontrado' });
  return res.json({ message: 'Produto atualizado' });
});

router.delete('/:id', authMiddleware, adminMiddleware, async (req: Request, res: Response) => {
  const deleted = await produtoRepository.delete(Number(req.params.id));
  if (!deleted) return res.status(404).json({ message: 'Produto não encontrado' });
  return res.json({ message: 'Produto removido' });
});

export default router;

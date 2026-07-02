import { Router, Request, Response } from 'express';
import { ReservaRepository } from '../repositories/ReservaRepository';
import { ReservaService } from '../services/ReservaService';
import { ReservaValidator } from '../utils/ReservaValidator';
import { CreateReservaDTO } from '../types';

const router = Router();
const service = new ReservaService(new ReservaRepository());

// Pix SIMULADO. O real (Mercado Pago) entra aqui depois, com validação de webhook.
function fakePix(id: number) {
  return {
    copia_e_cola: `00020126LAVACAR${String(id).padStart(6, '0')}520400005303986540510.005802BR5906LAVACAR6009SAOPAULO62070503***6304ABCD`,
    instrucao: 'Pagamento simulado — clique em "Já paguei" para confirmar e travar o horário.'
  };
}

// Disponibilidade de horários numa data (bloqueia datas passadas).
router.get('/disponibilidade', async (req: Request, res: Response) => {
  const data = String(req.query.data ?? '');
  const erro = ReservaValidator.validateData(data);
  if (erro) return res.status(400).json({ message: erro });
  return res.json(await service.disponibilidade(data));
});

// Cria a reserva (status pendente) — já trava o horário.
router.post('/', async (req: Request, res: Response) => {
  const dto = req.body as CreateReservaDTO;
  const result = await service.criar(dto);
  if (!result.ok) {
    return res.status(result.reason === 'slot_taken' ? 409 : 400).json({ message: result.message });
  }
  return res.status(201).json({ id: result.id, pix: fakePix(result.id) });
});

// Confirma o pagamento (simulado) — mantém o horário reservado.
router.post('/:id/pagar', async (req: Request, res: Response) => {
  const pago = await service.pagar(Number(req.params.id));
  if (!pago) return res.status(404).json({ message: 'Reserva não encontrada' });
  return res.json({ message: 'Pagamento confirmado! Seu horário está reservado.', status: 'pago' });
});

export default router;

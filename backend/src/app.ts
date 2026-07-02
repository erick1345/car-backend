import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response } from 'express';
import cors from 'cors';
import { UserRepository } from './repositories/UserRepository';
import { AuthService } from './services/AuthService';
import { UserService } from './services/UserService';
import { authMiddleware } from './middleware/auth';
import { UserValidator } from './utils/UserValidator';
import { Validators } from './utils/Validators';
import { RegisterDTO, LoginDTO, UpdateProfileDTO } from './types';
import servicoRoutes from './routes/servicoRoutes';
import produtoRoutes from './routes/produtoRoutes';
import agendamentoRoutes from './routes/agendamentoRoutes';
import reservaRoutes from './routes/reservaRoutes';

const app = express();

app.use(cors());
app.use(express.json());

const userRepository = new UserRepository();
const authService = new AuthService(userRepository);
const userService = new UserService(userRepository, authService);

type ProfileErrorReason = 'not_found' | 'email_change';

function sendProfileError(res: Response, reason: ProfileErrorReason): Response {
  const map = {
    not_found: { status: 404, message: 'Usuário não encontrado' },
    email_change: { status: 400, message: 'Não é permitido alterar o email' }
  };
  const { status, message } = map[reason];
  return res.status(status).json({ message });
}

// HEALTHCHECK
app.get('/health', (_req: Request, res: Response) => {
  return res.json({ status: 'ok' });
});

// CADASTRO
app.post('/register', async (req: Request, res: Response) => {
  const dto = req.body as RegisterDTO;
  const error = UserValidator.validateRegister(dto);
  if (error) return res.status(400).json({ message: error });
  const created = await userService.register(dto);
  if (!created) return res.status(409).json({ message: 'Email já cadastrado' });
  return res.status(201).json({ message: 'Usuário criado com sucesso' });
});

// LOGIN
app.post('/login', async (req: Request, res: Response) => {
  const { email, senha } = req.body as LoginDTO;
  if (!email || !senha) return res.status(400).json({ message: 'Email e senha são obrigatórios' });
  if (!Validators.isEmailValid(email)) return res.status(400).json({ message: 'Email inválido' });
  const result = await authService.login(email, senha);
  if (!result) return res.status(401).json({ message: 'E-mail ou senha incorretos' });
  return res.json(result);
});

// EDIÇÃO DO PRÓPRIO PERFIL (autenticada)
app.put('/users/profile', authMiddleware, async (req: Request, res: Response) => {
  const dto = req.body as UpdateProfileDTO;
  const error = UserValidator.validateProfileUpdate(dto);
  if (error) return res.status(400).json({ message: error });
  const result = await userService.updateOwnProfile(req.user!.id, dto);
  if (!result.ok) return sendProfileError(res, result.reason);
  return res.json({ message: 'Perfil atualizado com sucesso', user: result.user });
});

// CRUDs (todas as rotas autenticadas)
app.use('/servicos', servicoRoutes);
app.use('/produtos', produtoRoutes);
app.use('/agendamentos', agendamentoRoutes);

// Agendamento público de lavagem (sem login)
app.use('/reservas', reservaRoutes);

export { app };

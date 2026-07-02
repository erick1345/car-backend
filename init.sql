-- =====================================================================
-- Lava Car — schema
--
-- Executado pelo container MySQL na primeira inicialização do volume
-- (docker-entrypoint-initdb.d). Banco e usuário vêm do docker-compose.
-- Todas as tabelas usam CREATE TABLE IF NOT EXISTS (idempotente).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Login compartilhado entre os módulos (agendamento + estoque).
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  nome         VARCHAR(120)        NOT NULL,
  email        VARCHAR(160)        NOT NULL UNIQUE,
  cpf          VARCHAR(11)         NOT NULL UNIQUE,
  senha        VARCHAR(255)        NOT NULL,
  nivel_acesso ENUM('admin','cliente') NOT NULL DEFAULT 'cliente',
  created_at   TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Serviços de lavagem (CRUD admin; lista visível a usuários logados).
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS servicos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(120)   NOT NULL,
  descricao   VARCHAR(255)   NOT NULL DEFAULT '',
  preco       DECIMAL(10,2)  NOT NULL,
  duracao_min INT            NOT NULL DEFAULT 30,
  created_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Produtos da distribuidora (estoque) — CRUD admin.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS produtos (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nome       VARCHAR(120)   NOT NULL,
  categoria  VARCHAR(80)    NOT NULL DEFAULT '',
  quantidade INT            NOT NULL DEFAULT 0,
  preco      DECIMAL(10,2)  NOT NULL,
  created_at TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Agendamentos — relacionamento com usuarios e servicos.
-- UNIQUE(data, horario) trava dois agendamentos no mesmo slot.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS agendamentos (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id    INT  NOT NULL,
  servico_id    INT  NOT NULL,
  data_agendada DATE NOT NULL,
  horario       TIME NOT NULL,
  status        ENUM('pendente','confirmado','cancelado') NOT NULL DEFAULT 'pendente',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_agendamento_usuario FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_agendamento_servico FOREIGN KEY (servico_id)
    REFERENCES servicos(id),
  UNIQUE KEY uq_slot (data_agendada, horario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Reservas de lavagem (agendamento público, sem login).
-- UNIQUE(data, horario) garante que um horário só é reservado uma vez:
-- assim que alguém marca (status 'pendente') o slot fica indisponível;
-- o pagamento apenas confirma (status 'pago').
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reservas (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  cliente_nome     VARCHAR(120) NOT NULL,
  cliente_telefone VARCHAR(20)  NOT NULL,
  servico          VARCHAR(120) NOT NULL DEFAULT '',
  data_agendada    DATE NOT NULL,
  horario          TIME NOT NULL,
  status           ENUM('pendente','pago','cancelado') NOT NULL DEFAULT 'pendente',
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_reserva_slot (data_agendada, horario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

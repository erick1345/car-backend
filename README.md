# Lava Car — Backend + Infra

API em **Node + Express 5 + TypeScript** com **MySQL 8** (mysql2, consultas
parametrizadas), autenticação **JWT + bcrypt**, e toda a infraestrutura
(**Docker Compose + nginx** como proxy reverso com HTTPS). Frontend em repositório
próprio: [lava-car-front-end](https://github.com/erick1345/lava-car-front-end).

## Stack
- Express 5 + TypeScript (camadas: `database`, `entities`, `repositories`, `services`, `middleware`, `routes`, `utils`)
- MySQL 8 (`mysql2`, parametrizado), JWT (`jsonwebtoken`) + `bcrypt`
- Testes: Jest + supertest (e2e)
- Docker Compose (mysql + backend + frontend + nginx), nginx com TLS e cabeçalhos de segurança
- Husky (pre-commit/pre-push) + commitlint

## Funcionalidades
- Autenticação: cadastro, login (JWT), edição do próprio perfil (email travado)
- CRUDs autenticados, paginados, com guarda contra recurso inexistente:
  **Serviços**, **Produtos** (estoque), **Agendamentos** (relacionamento usuário↔serviço, trava de slot)

## Pré-requisitos
- Docker Desktop, mkcert
- O repositório do frontend clonado **como pasta irmã**:
  ```
  pasta/
    car-backend/          (este repo)
    lava-car-front-end/   (github.com/erick1345/lava-car-front-end)
  ```
  (o `docker-compose.yml` builda o frontend a partir de `../lava-car-front-end`)

## Subindo
```bash
# 1. HTTPS local
mkcert -install
mkdir -p nginx/certs
mkcert -cert-file nginx/certs/lava-car.local.pem -key-file nginx/certs/lava-car.local-key.pem lava-car.local

# 2. hosts: 127.0.0.1 lava-car.local

# 3. variáveis
cp .env.example .env   # editar segredos (nunca commitar o .env)

# 4. subir
docker compose up --build      # https://lava-car.local
```

## Testes
```bash
npm test     # roda a suíte (Jest + supertest) dentro do container do backend
```
Os testes rodam **dentro do container** (`docker compose exec -T backend npm test`)
porque o MySQL **não** é exposto fora da rede interna (apenas o nginx é exposto).

## Segurança (Rubrica)
- Segredos só em `.env` (no `.gitignore`); `.env.example` versionado
- HTTPS (mkcert) na 443, redirect 80→443, cabeçalhos de segurança no nginx
- Apenas o nginx exposto; mysql/backend/frontend na rede interna
- Senhas com bcrypt; SQL parametrizado (anti-injection)

## Git Flow
Branches: `main` (produção), `dev` (integração), `feature/*`.

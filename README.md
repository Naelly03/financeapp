# FinanceApp

Aplicação full-stack de gestão financeira pessoal: registre receitas e despesas, organize por categorias, defina metas mensais de gasto e acompanhe tudo em um dashboard. Possui plano gratuito e plano Premium com cobrança via Stripe.

<p align="center">
  <img src="docs/screenshots/login.png" alt="Tela de login do FinanceApp" width="900" />
</p>

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Pré-requisitos](#pré-requisitos)
- [Como rodar](#como-rodar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [API](#api)
- [Modelo de dados](#modelo-de-dados)
- [Scripts úteis](#scripts-úteis)
- [Testes](#testes)

## Funcionalidades

- **Autenticação:** cadastro, login, refresh token e logout, com JWT (access + refresh) e senhas com hash (bcryptjs).
- **Transações:** CRUD de receitas e despesas, com filtros por mês, ano, tipo e categoria, e paginação.
- **Categorias:** categorias padrão do sistema (Alimentação, Transporte, Moradia, Salário, Freelance, entre outras) e categorias personalizadas por usuário.
- **Metas:** limite de gasto por categoria a cada mês/ano.
- **Resumo (dashboard):** visão consolidada das finanças com gráficos.
- **Planos e cobrança:** plano `FREE` (limite de 50 transações por mês) e `PREMIUM` via Stripe (checkout, portal do cliente e webhook).
- **Segurança:** rate limiting global (60 req/min) e mais restrito nas rotas de auth (5 req/min), validação de DTOs com whitelist e filtro global de exceções.
- **Documentação:** Swagger disponível em ambiente de desenvolvimento.

## Tecnologias

**Backend** ([backend/](backend/))

- NestJS 10, TypeScript
- Prisma 5 + PostgreSQL 16
- Passport + JWT, bcryptjs
- Stripe
- class-validator / class-transformer
- Swagger (`@nestjs/swagger`), Throttler
- Jest, ESLint, Prettier, Husky + lint-staged

**Frontend** ([frontend/](frontend/))

- Next.js 16 (App Router) e React 19
- Tailwind CSS 4
- TanStack Query, Zustand, Axios
- React Hook Form + Zod
- Recharts

**Infra**

- Docker Compose para o PostgreSQL (banco de desenvolvimento e banco de testes)

## Estrutura do projeto

```
financeapp/
├── backend/
│   ├── prisma/            # schema, migrations e seed
│   ├── src/
│   │   ├── common/        # decorators, DTOs, filtros e guards
│   │   ├── config/        # configuração da aplicação
│   │   ├── modules/       # auth, users, categories, transactions, goals, summary, billing
│   │   └── prisma/        # PrismaService
│   ├── test/              # testes e2e
│   └── docker-compose.yml
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── (auth)/    # login e registro
│       │   └── (app)/     # dashboard, transactions, categories, goals, billing, profile
│       ├── lib/           # cliente da API e store de autenticação
│       └── types/
└── docs/screenshots/
```

## Pré-requisitos

- [Node.js](https://nodejs.org/) 20+
- [pnpm](https://pnpm.io/)
- [Docker](https://www.docker.com/) (para o PostgreSQL)

## Como rodar

### 1. Backend (porta 3001)

```bash
cd backend
pnpm install
cp .env.example .env        # no PowerShell: copy .env.example .env
docker compose up -d        # sobe o PostgreSQL
pnpm prisma:generate
pnpm prisma:migrate         # cria as tabelas
pnpm prisma:seed            # opcional: categorias padrão
pnpm start:dev
```

- API: http://localhost:3001/api/v1
- Swagger: http://localhost:3001/api/docs

### 2. Frontend (porta 3000)

Em outro terminal:

```bash
cd frontend
pnpm install
pnpm dev
```

Acesse http://localhost:3000. O backend deve estar rodando antes, pois o `FRONTEND_URL` do backend (CORS) aponta para essa porta.

### Portas do banco

O `docker-compose.yml` do backend expõe:

| Serviço          | Porta local |
| ---------------- | ----------- |
| `financeapp_db`  | `5435`      |
| `financeapp_db_test` | `5434`  |

Se alguma dessas portas já estiver em uso na sua máquina (`port is already allocated`), altere o mapeamento em `backend/docker-compose.yml` e ajuste o `DATABASE_URL` no `.env`.

## Variáveis de ambiente

Arquivo `backend/.env` (modelo em [backend/.env.example](backend/.env.example)):

| Variável                  | Descrição                                                                 |
| ------------------------- | ------------------------------------------------------------------------- |
| `NODE_ENV`                | `development` ou `production`. O Swagger só é exposto fora de produção.   |
| `PORT`                    | Porta da API (padrão `3001`).                                             |
| `FRONTEND_URL`            | Origem permitida no CORS (padrão `http://localhost:3000`).                |
| `DATABASE_URL`            | String de conexão do PostgreSQL. Deve apontar para a porta do Docker (`5435`). |
| `JWT_ACCESS_SECRET`       | Segredo do access token (mínimo 32 caracteres).                           |
| `JWT_REFRESH_SECRET`      | Segredo do refresh token (mínimo 32 caracteres).                          |
| `STRIPE_SECRET_KEY`       | Chave secreta do Stripe. Só precisa ser real para testar o billing.       |
| `STRIPE_WEBHOOK_SECRET`   | Segredo do webhook do Stripe.                                             |
| `STRIPE_PREMIUM_PRICE_ID` | ID do preço do plano Premium no Stripe.                                   |

Para gerar um segredo JWT:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## API

Prefixo global `/api` com versionamento por URI (`/api/v1`). Um guard JWT global protege todas as rotas via Bearer token, exceto as públicas: `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh` e `POST /billing/webhook`.

| Recurso      | Endpoints                                                                       |
| ------------ | ------------------------------------------------------------------------------- |
| Auth         | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout` |
| Users        | `GET /users/me`                                                                 |
| Categories   | `GET /categories`, `POST /categories`, `PATCH /categories/:id`, `DELETE /categories/:id` |
| Transactions | `GET /transactions`, `POST /transactions`, `PATCH /transactions/:id`, `DELETE /transactions/:id` |
| Goals        | `GET /goals`, `POST /goals`, `PATCH /goals/:id`, `DELETE /goals/:id`            |
| Summary      | `GET /summary`                                                                  |
| Billing      | `POST /billing/checkout`, `POST /billing/portal`, `POST /billing/webhook`       |

A documentação interativa completa está no Swagger (`/api/docs`).

## Modelo de dados

Definido em [backend/prisma/schema.prisma](backend/prisma/schema.prisma):

- **User:** email, nome, senha (hash), plano (`FREE` | `PREMIUM`), dados de assinatura do Stripe e refresh token (hash).
- **Category:** nome, ícone, cor; pode ser global (`isSystem`) ou do usuário. Nome único por usuário.
- **Transaction:** valor, tipo (`INCOME` | `EXPENSE`), descrição, data, categoria e usuário.
- **Goal:** meta de gasto por categoria, mês e ano. Única por usuário/categoria/mês/ano.

## Scripts úteis

**Backend**

| Comando                 | Descrição                              |
| ----------------------- | -------------------------------------- |
| `pnpm start:dev`        | Servidor em modo watch                 |
| `pnpm build`            | Compila o projeto                      |
| `pnpm start:prod`       | Roda a versão compilada                |
| `pnpm lint`             | ESLint com correção automática         |
| `pnpm format`           | Prettier                               |
| `pnpm prisma:migrate`   | Cria/aplica migrations em desenvolvimento |
| `pnpm prisma:migrate:prod` | Aplica migrations em produção       |
| `pnpm prisma:studio`    | Interface visual do banco              |
| `pnpm prisma:seed`      | Popula categorias padrão               |

**Frontend**

| Comando      | Descrição                  |
| ------------ | -------------------------- |
| `pnpm dev`   | Servidor de desenvolvimento |
| `pnpm build` | Build de produção          |
| `pnpm start` | Roda o build de produção   |
| `pnpm lint`  | ESLint                     |

## Testes

```bash
cd backend
pnpm test        # unitários
pnpm test:cov    # cobertura
pnpm test:e2e    # end-to-end
```

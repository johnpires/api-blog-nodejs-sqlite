# API de Blog com Node.js + Express + SQLite + Paginação

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?logo=jsonwebtokens&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue)

API RESTful completa para um blog, construída com Node.js, Express e SQLite. Inclui CRUD de posts e comentários, autenticação JWT com refresh tokens, paginação eficiente, busca textual, controle de acesso por roles e boas práticas de segurança.

## Funcionalidades

- CRUD completo de posts com soft delete
- Sistema de categorias
- Comentários com respostas aninhadas (até 3 níveis)
- Autenticação JWT com refresh token rotation
- Controle de acesso por roles (Admin, Author, Reader)
- Paginação eficiente com metadados
- Busca textual e filtragem por categoria
- Validação de dados com Joi
- Rate limiting e headers de segurança (Helmet)
- Logging com Morgan
- Tratamento global de erros

## Tecnologias

- **Runtime:** Node.js 18+
- **Framework:** Express 4.x
- **Banco de Dados:** SQLite 3 (better-sqlite3)
- **Autenticação:** JWT (jsonwebtoken) + bcryptjs
- **Validação:** Joi
- **Segurança:** Helmet, express-rate-limit, CORS
- **Testes:** Jest + Supertest

## Pré-requisitos

- Node.js 18 ou superior
- npm 9 ou superior

## Instalação

```bash
# Clone o repositório
git clone <url-do-repositorio>
cd api-blog-nodejs-sqlite

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env

# Execute as migrations
npm run migrate

# (Opcional) Popule com dados de exemplo
npm run seed
```

## Como Executar

```bash
# Desenvolvimento (com auto-reload)
npm run dev

# Produção
npm start
```

A API estará disponível em `http://localhost:3000`.

## Variáveis de Ambiente

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `PORT` | Porta do servidor | `3000` |
| `NODE_ENV` | Ambiente (development/production) | `development` |
| `JWT_SECRET` | Chave secreta para tokens JWT | — |
| `JWT_EXPIRES_IN` | Tempo de expiração do access token | `15m` |
| `REFRESH_TOKEN_DAYS` | Dias de validade do refresh token | `7` |
| `DATABASE_PATH` | Caminho do arquivo SQLite | `./data/blog.db` |
| `CORS_ORIGIN` | Origem permitida para CORS | `*` |

## Endpoints da API

### Autenticação
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/register` | Registrar novo usuário |
| POST | `/api/auth/login` | Fazer login |
| POST | `/api/auth/refresh` | Renovar access token |
| POST | `/api/auth/logout` | Fazer logout |

### Posts
| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| GET | `/api/posts` | Listar posts (paginado) | Não |
| GET | `/api/posts/:slug` | Detalhe de um post | Não |
| POST | `/api/posts` | Criar post | Admin/Author |
| PUT | `/api/posts/:id` | Editar post | Owner/Admin |
| DELETE | `/api/posts/:id` | Deletar post (soft) | Admin |

### Categorias
| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| GET | `/api/categories` | Listar categorias | Não |
| GET | `/api/categories/:slug` | Detalhe da categoria | Não |
| POST | `/api/categories` | Criar categoria | Admin |
| PUT | `/api/categories/:id` | Editar categoria | Admin |
| DELETE | `/api/categories/:id` | Deletar categoria | Admin |

### Comentários
| Método | Rota | Descrição | Auth |
|--------|------|-----------|------|
| GET | `/api/posts/:postId/comments` | Listar comentários | Não |
| POST | `/api/posts/:postId/comments` | Criar comentário | Sim |
| PUT | `/api/comments/:id` | Editar comentário | Owner/Admin |
| DELETE | `/api/comments/:id` | Deletar comentário | Owner/Admin |

## Testes

```bash
# Executar todos os testes
npm test

# Executar com coverage
npm run test:coverage
```

## Estrutura do Projeto

```
src/
├── app.js                 # Configuração do Express
├── server.js              # Entry point
├── config/
│   └── index.js           # Variáveis de ambiente
├── database/
│   ├── connection.js      # Conexão SQLite
│   ├── schema.js          # Criação de tabelas
│   ├── migrate.js         # Script de migration
│   └── seed.js            # Dados de exemplo
├── controllers/
│   ├── AuthController.js
│   ├── PostController.js
│   ├── CategoryController.js
│   └── CommentController.js
├── middleware/
│   ├── auth.js            # Autenticação JWT
│   ├── ownership.js       # Verificação de propriedade
│   └── errorHandler.js    # Tratamento global de erros
├── models/
│   ├── UserRepository.js
│   ├── PostRepository.js
│   ├── CategoryRepository.js
│   ├── CommentRepository.js
│   └── RefreshTokenRepository.js
├── routes/
│   ├── auth.js
│   ├── posts.js
│   ├── categories.js
│   └── comments.js
└── utils/
    └── AppError.js
```

## Curso Completo

Este projeto faz parte do curso **API de Blog com Node.js + Express + SQLite + Paginação** na plataforma DestinoDev.

Acesse: [https://destinodev.com/cursos/api-blog-nodejs-sqlite](https://destinodev.com/cursos/api-blog-nodejs-sqlite)

## Licença

MIT

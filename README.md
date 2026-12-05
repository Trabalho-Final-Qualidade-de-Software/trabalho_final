# Afazer · Trabalho Final de Garantia da Qualidade de Software

Gerenciador de tarefas com estratégia de testes cobrindo os três níveis da Pirâmide de Testes: **Unitários**, **Integração** e **Ponta a Ponta (E2E)**.

| Nível      | Testes                         | Ferramentas                                   |
| ---------- | ------------------------------ | --------------------------------------------- |
| Unitário   | **58** (40 na API + 18 no web) | Vitest, com mock, stub, spy, fake e dummy     |
| Integração | **33**                         | Vitest + Supertest + SQLite real              |
| E2E        | **10 cenários**                | Playwright (Chromium), com vídeo e screenshot |

Cobertura da API (unitários + integração): **95% das instruções e 97% das linhas** (`npm run test:coverage`).

---

## 1. Identificação da Equipe

| Nome completo                         | Matrícula  |
| ------------------------------------- | ---------- |
| Alessandro César Costa Guimarães      | PI23100881 |
| Alex Caprian Oliveira Silva           | PI23100555 |
| Carlos Eduardo Viana Alves            | PI23100683 |
| Daniel Felipe Siqueira Silva Bandeira | PI23100931 |
| Jefferson Mateus Lima Silva           | PI23100728 |
| Luana Maria Alves Caldas              | PI23100726 |
| Maria Eduarda Viana Nascimento        | PI23100685 |
| Samuel Fernandes de Oliveira          | PI23100632 |
| Vitor Manoel da Silva Costa           | PI23100577 |

---

## 2. Descrição do Sistema

O **Afazer** é um sistema de gerenciamento de tarefas que permite aos usuários organizar suas atividades de forma individualizada. A plataforma oferece recursos para criação, edição, acompanhamento e gerenciamento de tarefas, permitindo classificá-las por categorias, prioridades e prazos. Também disponibiliza indicadores de desempenho por meio de um painel de métricas, facilitando o acompanhamento das atividades. Cada usuário possui um ambiente próprio, garantindo a privacidade e a separação dos dados entre as contas.

**Módulos implementados:**

- **Módulo 1 · Tarefas:** permite criar, visualizar, editar, concluir, reabrir e excluir tarefas, com informações de título, descrição, prioridade, prazo e categoria. Disponibiliza filtros, pesquisa por título, identificação de tarefas atrasadas e indicadores de acompanhamento.
- **Módulo 2 · Categorias:** possibilita cadastrar, consultar, editar e excluir categorias personalizadas, com identificação por nome e cor. Também apresenta informações sobre a quantidade de tarefas associadas a cada categoria.
- **Autenticação:** oferece funcionalidades de cadastro, login e logout, utilizando autenticação JWT armazenada em cookie `httpOnly`, além de proteção contra tentativas excessivas de acesso.

**Telas / rotas navegáveis:**

- `/login`: acesso à plataforma.
- `/cadastro`: criação de novas contas.
- `/`: painel principal com resumo e listagem de tarefas.
- `/tarefas/nova`: cadastro de tarefas.
- `/tarefas/:id`: visualização e edição de tarefas.
- `/categorias`: gerenciamento de categorias.

**Persistência:** o sistema utiliza SQLite por meio do módulo nativo `node:sqlite` do Node.js, com migrações SQL versionadas para organização e evolução da estrutura do banco de dados.

### Arquitetura

Monorepo com npm workspaces:

```
apps/api   Express + TypeScript — POO e SOLID em camadas
apps/web   React + Vite + TypeScript — atomic design
e2e/       Playwright — cenários ponta a ponta
```

**API (camadas e SOLID):**

```
http (rotas → middlewares → controllers → schemas zod)
  → application/services (AuthService, TaskService, CategoryService, DashboardService)
    → domain (entidades Task, Category e User; interfaces ITaskRepository, IClock, ITokenService…)
      ← infrastructure (SqliteTaskRepository, JwtTokenService, BcryptPasswordHasher, SystemClock)
```

- **S:** o controller só traduz HTTP, o service aplica a regra de negócio e o repositório só persiste.
- **O / L:** os services dependem de interfaces. Os repositórios SQLite e os fakes em memória dos testes são intercambiáveis.
- **I:** as interfaces são pequenas (`IClock`, `IPasswordHasher`, `ITokenService`).
- **D:** a injeção de dependência fica em um único ponto, `apps/api/src/container.ts` (composition root).
- Os erros seguem um formato único: `{ error: { code, message, details } }` (401, 404, 409 e 422).

**Web (atomic design):** `apps/web/src/components/{atoms,molecules,organisms,templates}` e `apps/web/src/pages`. O design system (tokens claro/escuro e classes em camadas CSS) fica em `apps/web/src/styles/` e segue o **neobrutalismo**: bordas grossas, sombras sólidas deslocadas, cores chapadas e saturadas, fonte Space Grotesk e botões que "afundam" ao clicar. O texto sobre as cores vivas é sempre preto, e o foco de teclado é bem visível, para manter contraste AA e acessibilidade.
O usuário escolhe entre tema claro e escuro por um botão no login e na barra lateral. A escolha fica salva no navegador; sem escolha, o sistema segue o tema do sistema operacional.

---

## 3. Mapeamento da Suíte de Testes

### Unitários (58)

| Nível do Teste | Arquivo/Classe de Teste                                     | O que está sendo validado                                                                                                                                 | Dublê/Ferramenta utilizada                                                                                                                           |
| -------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unitário       | `apps/api/tests/unit/services/AuthService.test.ts` (5)      | Cadastro com e-mail normalizado e hash da senha; e-mail duplicado (409); login correto; senha errada e e-mail inexistente com a mesma mensagem (401)      | **Mock** (`vi.fn` no `IUserRepository`), **Stub** (`IPasswordHasher` com respostas prontas), **Spy** (`vi.spyOn` no `JwtTokenService` real) · Vitest |
| Unitário       | `apps/api/tests/unit/services/TaskService.test.ts` (6)      | Valores padrão; atraso pelo relógio; categoria de outro usuário (422); filtro por status e busca; conclusão e reabertura; isolamento entre usuários (404) | **Fake** (`InMemoryTaskRepository`, `InMemoryCategoryRepository`), **Stub** (`FixedClock`) · Vitest                                                  |
| Unitário       | `apps/api/tests/unit/services/CategoryService.test.ts` (5)  | Nome único sem diferenciar maiúsculas; mesmo nome em usuários diferentes; renomear; categoria de outro usuário (404)                                      | **Fake** (`InMemoryCategoryRepository`), **Stub** (`FixedClock`) · Vitest                                                                            |
| Unitário       | `apps/api/tests/unit/services/DashboardService.test.ts` (4) | Métricas sem tarefas (sem divisão por zero); atrasadas e janela de 7 dias; taxa arredondada; só tarefas do usuário                                        | **Fake** (`InMemoryTaskRepository`), **Stub** (`FixedClock`) · Vitest                                                                                |
| Unitário       | `apps/api/tests/unit/domain/Task.test.ts` (9)               | Regra de atraso (antes, no dia e depois do prazo); concluir, reabrir e idempotência; ordenação da lista                                                   | Sem dublês (entidade pura) · Vitest `it.each`                                                                                                        |
| Unitário       | `apps/api/tests/unit/security/JwtTokenService.test.ts` (4)  | Assinar e verificar; token de outro segredo; token expirado; algoritmo `none` recusado                                                                    | Sem dublês · Vitest                                                                                                                                  |
| Unitário       | `apps/api/tests/unit/http/errorHandler.test.ts` (3)         | `AppError` vira status e corpo padrão; 409; erro inesperado vira 500 sem vazar detalhes                                                                   | **Mock** (`Response` com `vi.fn`), **Dummy** (`Request` e `next`) · Vitest                                                                           |
| Unitário       | `apps/api/tests/unit/config/env.test.ts` (4)                | Quando criar os dados de demonstração: padrão por ambiente, desligar pela variável, **nunca em produção**, valor inválido recusado                        | Sem dublês (função pura) · Vitest                                                                                                                    |
| Unitário       | `apps/web/src/lib/format.test.ts` (9)                       | Prazo relativo ("Hoje", "Amanhã", "Ontem"), dias de atraso, iniciais, plural e data local                                                                 | Sem dublês · Vitest                                                                                                                                  |
| Unitário       | `apps/web/src/lib/theme.test.ts` (9)                        | Tema: a escolha salva vence o sistema; sem escolha segue o sistema; valor salvo inválido é ignorado; alternância claro ↔ escuro; validação do valor       | Sem dublês (funções puras) · Vitest `it.each`                                                                                                        |

### Integração (33), com rotas, banco SQLite real e middleware de autenticação

| Nível do Teste | Arquivo/Classe de Teste                                 | O que está sendo validado                                                                                                                                                                                                                                    | Dublê/Ferramenta utilizada                                                        |
| -------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Integração     | `apps/api/tests/integration/auth.test.ts` (8)           | Cadastro grava no banco (senha em bcrypt) e define cookie `httpOnly`; `/me` com sessão; login inválido (401); **middleware**: sem cookie (401 `UNAUTHENTICATED`) e token adulterado (401 `INVALID_TOKEN`); e-mail duplicado (409); senha fraca (422); logout | Supertest (`request.agent` mantém o cookie) + SQLite real em diretório temporário |
| Integração     | `apps/api/tests/integration/tasks.test.ts` (5)          | Rotas exigem sessão; CRUD completo persistido; filtros, busca e escape de `%`; isolamento entre usuários (404); validação (título, data inválida, categoria alheia)                                                                                          | Supertest + SQLite real; **Stub** só do relógio (`FixedClock`)                    |
| Integração     | `apps/api/tests/integration/categories.test.ts` (6)     | Sessão obrigatória; CRUD com contagens calculadas por SQL; `ON DELETE SET NULL` mantém a tarefa; nome duplicado (409); cor inválida (422); categoria de outro usuário (404)                                                                                  | Supertest + SQLite real                                                           |
| Integração     | `apps/api/tests/integration/dashboard.test.ts` (2)      | Resumo exige sessão; métricas mudam ao criar e concluir tarefas                                                                                                                                                                                              | Supertest + SQLite real + `FixedClock`                                            |
| Integração     | `apps/api/tests/integration/seed.test.ts` (6)           | Migrações de seed criam só o usuário de teste, com categorias e tarefas; login `test@email.com` e métricas do painel; senha errada recusada; conta nova não vê os dados de teste; rodar de novo não duplica; sem seed o banco nasce vazio                    | Supertest + SQLite real                                                           |
| Integração     | `apps/api/tests/integration/health.test.ts` (4)         | Saúde da API; 404 padrão; JSON malformado (400); migrações criam as tabelas                                                                                                                                                                                  | Supertest + SQLite real                                                           |
| Integração     | `apps/api/tests/integration/loginRateLimit.test.ts` (2) | `/auth/login` bloqueia com 429 `TOO_MANY_REQUESTS` após exceder o limite de tentativas na janela; `/auth/register` não é afetado pelo limite do login                                                                                                        | Supertest + SQLite real; limite reduzido via env só para o teste                  |

### E2E (10 cenários), com evidências em vídeo e screenshot

| Nível do Teste | Arquivo/Classe de Teste     | O que está sendo validado                                                                                                                                                                           | Dublê/Ferramenta utilizada                                                 |
| -------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| E2E            | `e2e/critical-path.spec.ts` | **Caminho crítico completo:** acesso sem sessão → cadastro → painel vazio → criar categoria → criar tarefa (alta, atrasada) → resumo → concluir → editar e reabrir → excluir com confirmação → sair | Playwright (Chromium), vídeo e 8 screenshots nomeados                      |
| E2E            | `e2e/auth-errors.spec.ts`   | **Fluxos de erro:** login com senha errada; rota privada sem sessão volta ao destino depois do login; cadastro com senha fraca e e-mail duplicado                                                   | Playwright, vídeo e screenshot                                             |
| E2E            | `e2e/tasks.spec.ts`         | Título curto não cria a tarefa (erro no campo); abas, busca e filtros na URL; nome de categoria repetido; excluir categoria mantém a tarefa                                                         | Playwright, vídeo e screenshot; dados preparados pela API (`page.request`) |
| E2E            | `e2e/theme.spec.ts`         | **Tema claro/escuro:** alterna no login e a escolha continua depois de recarregar; sem escolha segue o tema do sistema; na sidebar troca o tema e ele se mantém ao navegar                          | Playwright (`emulateMedia` simula o tema do sistema), screenshots          |

> **Bug encontrado pela suíte:** o cenário "rota privada sem sessão" mostrou que, depois do login, o app ia para `/` em vez da página que o usuário tentou abrir. A correção está no commit `fix(web): volta para a pagina de destino depois do login`.

**Metas mínimas:**

- [x] Pelo menos 10 testes unitários (com no mínimo 2 tipos de dublês de teste documentados): **58 testes, com 5 tipos de dublê** (mock, stub, spy, fake e dummy)
- [x] Pelo menos 4 testes de integração (rotas + banco real; middleware de autenticação ou serviço externo): **33 testes**
- [x] Pelo menos 3 cenários E2E (caminho crítico completo + fluxo de erro, com evidências em vídeo/screenshot): **10 cenários**

---

## 4. Instruções de Instalação e Execução

### Pré-requisitos

- **Node.js 22 LTS (22.13 ou mais novo) ou 24 LTS.** O SQLite é o módulo nativo `node:sqlite`, então não precisa instalar banco. Versões ímpares (como a 23) funcionam, mas o ESLint avisa que não são suportadas oficialmente.
- **npm 10+**
- **Banco de dados:** SQLite, criado automaticamente em `apps/api/data/afazer.sqlite` na primeira execução.

### Instalação das dependências

```bash
npm install
npx playwright install chromium   # navegador dos testes E2E (só na primeira vez)
```

Opcional: copie `apps/api/.env.example` para `apps/api/.env` para mudar porta, banco ou segredo do JWT. Sem esse arquivo, valem os padrões de desenvolvimento.

### Executando a aplicação

```bash
npm run dev
```

- Web: http://localhost:5173
- API: http://localhost:3333/api (saúde em `/api/health`)

#### Dados de demonstração

Em desenvolvimento, a API aplica **migrações de seed** (`apps/api/src/infrastructure/database/migrations/seeds/`) logo depois das migrações de esquema, e a plataforma já abre preenchida com um único usuário de teste:

| E-mail           | Senha   | O que tem                                                                  |
| ---------------- | ------- | -------------------------------------------------------------------------- |
| `test@email.com` | `senha` | 4 categorias e 12 tarefas: 3 concluídas, 2 atrasadas, 3 vencendo em 7 dias |

- A senha `senha` não segue a regra do cadastro (8+ caracteres com letras e números) de propósito: a conta é criada direto no banco, só para desenvolvimento. Quem se cadastra pela tela continua sujeito à regra.
- Os prazos são relativos ao dia em que o seed roda, então sempre há tarefas atrasadas e da semana.
- Cada seed roda uma vez só (fica registrado em `schema_migrations`).
- Para recomeçar do zero, pare o servidor e apague `apps/api/data/`.
- Para desligar, defina `SEED_DEMO_DATA=false` em `apps/api/.env`.
- Em **produção os dados de demonstração nunca são criados**, e os testes automatizados usam banco limpo.

Build de produção: `npm run build`, depois `npm start` (API) e `npm run preview -w @afazer/web` (web).

### Executando os testes

```bash
# Testes unitários (API + web)
npm run test:unit

# Testes de integração (API com SQLite real)
npm run test:integration

# Testes E2E (sobe API e web sozinho, em portas 3334/5174, com banco isolado)
npm run test:e2e

# Suíte completa
npm run test:all
```

Outros comandos: `npm run typecheck`, `npm run lint`, `npm run test:coverage` (cobertura da API em `apps/api/coverage/`) e `npm run test:e2e:report` (relatório HTML do Playwright).

Evidências dos testes E2E (vídeos/screenshots) são salvas em: **`e2e/evidencias/`**, uma pasta por cenário com `video.webm`, screenshots e trace em caso de falha. O relatório HTML fica em `playwright-report/`. As duas pastas ficam fora do git; gere de novo com `npm run test:e2e`.

---

## Integrantes do Grupo

- Alessandro César
- Alex Caprian
- Carlos Eduardo
- Daniel Siqueira
- Jefferson Mateus
- Luana Maria
- Maria Eduarda
- Samuel Fernandes
- Vitor Manoel

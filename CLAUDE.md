---
name: crm-imob
description: >
  Skill de desenvolvimento do projeto CRM Imobiliário — SaaS multi-tenant para gestão
  de leads, follow-up, metas e equipes de imobiliárias. Use esta skill SEMPRE que o
  usuário mencionar o CRM imobiliário, pedir para codar qualquer feature do sistema,
  configurar o ambiente, criar módulos NestJS, componentes Next.js/React Native, modelar
  banco, criar telas, relatórios, metas, kanban, follow-up, ou qualquer funcionalidade
  descrita neste projeto. Também use quando o usuário falar em corretor, lead, funil,
  imobiliária, empreendimento, lançamento, revenda, VGV, follow-up, meta de vendas,
  kanban imobiliário, equipe de corretores, ou hierarquia de usuários do CRM.
---

# CRM Imobiliário — Skill de Desenvolvimento

## O Produto

**Nome:** Smart CRM (S e C maiúsculos, com espaço). Era "CRM Imob": o nome antigo continua só em identificadores
(pacote `crm-imob-front`, repositórios, URL da API no Railway, store `crm-auth`), que não mudam sem decisão à parte.

SaaS multi-tenant para imobiliárias gerenciarem leads, follow-up, metas e equipes.
Focado em corretores de **lançamento e revenda** que perdem clientes por falta de follow-up
e precisam de controle de metas de VGV.

---

## Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Frontend Web | Next.js 14 (App Router) |
| Mobile | React Native + Expo |
| Backend | NestJS + TypeScript strict |
| Banco de dados | PostgreSQL (Neon.tech) + Prisma ORM |
| Auth | Supabase Auth ou JWT próprio |
| Storage (docs/fotos) | Supabase Storage |
| Filas / Jobs | BullMQ + Redis (Upstash) |
| IA (score de lead) | Google Gemini API (gratuito) |
| Email | Resend |
| Push notifications | OneSignal |
| Pagamentos | Stripe |
| Deploy Frontend | Vercel |
| Deploy Backend | Railway |
| UI | Tailwind CSS + shadcn/ui |
| Validação Frontend | Zod |
| Validação Backend | class-validator + class-transformer |

---

## Arquitetura Multi-tenant

- **Estratégia:** 1 banco, separação por `organization_id` em todas as tabelas
- **Isolamento:** Row Level Security (RLS) no PostgreSQL
- **Como funciona:** o backend seta `SET app.current_tenant = '<org_id>'` a cada request
- **Nunca** criar banco separado por cliente — tudo na mesma instância Neon

---

## Hierarquia de Usuários (Roles)

```
Diretor       → acesso total à organização
  └── Gerente → acesso total à organização
        └── Coordenador → acesso apenas à sua equipe (team_id)
              └── Corretor    → acesso apenas aos seus leads
              └── Administrativo → acesso configurável
```

**Regra de visibilidade:**
- `diretor` e `gerente`: veem tudo da organização
- `coordenador`: veem apenas usuários e leads do seu `team_id`
- `corretor`: veem apenas seus próprios leads (`owner_id = user.id`)
- `administrativo`: acesso configurável (sem leads por padrão)

---

## Modelo de Dados — Tabelas Principais

```
organizations                          → tenants (imobiliárias)
  ├── teams                            → equipes (1 coordenador por equipe)
  ├── users                            → todos os perfis (role + team_id)
  ├── funnel_stages                    → etapas do kanban (padrão + customizadas)
  ├── properties                       → empreendimentos (lançamento) e imóveis (revenda)
  ├── leads                            → clientes/leads (rico: financeiro + contrato + IA)
  │     ├── lead_properties            → vínculo lead ↔ imóvel/empreendimento
  │     ├── interactions               → histórico de follow-up
  │     ├── tasks                      → tarefas encadeadas (has_next_task flag)
  │     └── documents                  → documentos do cliente (futuro)
  ├── goals                            → metas (organização | equipe | individual)
  │     └── goal_daily_entries         → preenchimento diário do funil do corretor
  └── sales                            → vendas realizadas (base dos relatórios)
```

O arquivo `schema.sql` completo está em `/schema.sql` (raiz do projeto).

---

## Módulos NestJS

```
src/modules/
  ├── auth/               → JWT, login, refresh token
  ├── organizations/      → CRUD de organizações + onboarding
  ├── users/              → CRUD usuários + hierarquia
  ├── teams/              → CRUD equipes + coordenador
  ├── leads/              → CRUD leads + filtros + score IA
  ├── interactions/       → histórico de follow-up
  ├── tasks/              → tarefas encadeadas + lembretes
  ├── properties/         → empreendimentos e revenda
  ├── funnel/             → etapas do kanban (padrão + custom)
  ├── goals/              → metas + funil individual + entradas diárias
  ├── sales/              → registro de vendas + comissão
  ├── reports/            → relatórios (período, VGV, equipe, corretor)
  ├── ai/                 → integração Gemini (score + próximos passos)
  └── notifications/      → jobs de follow-up (BullMQ + OneSignal)
```

### Padrão de Camadas (obrigatório em todos os módulos)

```
Controller  → recebe request, valida DTO, chama Service
Service     → regra de negócio pura, chama Repository
Repository  → acessa Prisma, sem lógica de negócio
```

---

## Páginas — Frontend (Next.js)

```
app/
  ├── (auth)/
  │   ├── login/
  │   └── cadastro/
  └── (dashboard)/
      ├── page.tsx                  → Dashboard principal
      ├── leads/
      │   ├── page.tsx              → Lista + Kanban
      │   └── [id]/page.tsx         → Detalhe do lead
      ├── tarefas/page.tsx          → Tarefas em aberto
      ├── funil/page.tsx            → Etapas do funil (coordenador ou superior)
      ├── empreendimentos/
      │   ├── page.tsx
      │   └── [id]/page.tsx
      ├── equipe/page.tsx           → Gestão da equipe
      ├── perfil/page.tsx           → Meu perfil (dados e troca de senha)
      ├── assinatura/page.tsx       → Assinatura (diretor): plano, usuários, vencimento, dados de cobrança
      ├── assinatura/retorno/page.tsx → Volta do pagamento no Asaas (espera o webhook confirmar)
      ├── admin/page.tsx            → Painel do superadministrador (imobiliárias e assinaturas)
      ├── admin/webhooks/page.tsx   → Últimas 100 entregas de webhook (depuração)
      ├── metas/
      │   ├── page.tsx              → Visão geral das metas
      │   └── [id]/page.tsx         → Detalhe + funil diário
      └── relatorios/page.tsx       → Relatórios
```

---

## Dashboard — Componentes

O dashboard tem as seguintes seções:

1. **Alertas importantes** — leads sem contato há N dias, tarefas vencidas
2. **Tarefas em aberto** — lista rápida com due_date
3. **Funil de vendas** — visual com contagem de leads por `funnel_stage`
4. **Assinados por empreendimento** — vendas agrupadas por `property_id`
5. **Ranking TOP 5 por quantidade** — corretores com mais vendas no período
6. **Ranking TOP 5 por VGV** — corretores com maior VGV no período
7. **Filtro de período** — mês atual (padrão), qualquer mês ou ano todo

---

## Kanban de Leads

- Etapas vêm da tabela `funnel_stages` (order_index define a ordem)
- **Etapas padrão** (`is_default = true`): não podem ser deletadas, apenas renomeadas
- **Etapas customizadas**: CRUD livre pelo usuário
- Etapas padrão do sistema:
  `Novo → Contato → Qualificação → Simulação → Agendamento → Negociação → Ganho → Perdido`
- Drag & drop atualiza `lead.funnel_stage_id`

---

## Follow-up — Lógica de Encadeamento

```
Task concluída (status = 'concluida')
  └── has_next_task = true?
        └── Abre formulário inline para criar próxima task
              └── Nova task com parent_task_id = task atual
```

Campos obrigatórios de uma task:
- `title`, `type`, `due_date`, `assigned_to`, `priority`
- `has_next_task` (checkbox no formulário)

---

## Score de IA (Gemini)

- **Acionado manualmente** pelo corretor (botão "Analisar com IA" no detalhe do lead)
- **Input para o Gemini:** histórico de `interactions` + dados financeiros do lead
- **Output esperado (JSON):**
```json
{
  "score": 78,
  "summary": "Cliente demonstra interesse real, renda compatível, aguarda simulação.",
  "next_steps": ["Enviar simulação até sexta", "Agendar visita ao decorado"]
}
```
- Salva em `leads.ai_score`, `leads.ai_summary`, `leads.ai_next_steps`, `leads.ai_updated_at`

---

## Metas — 3 Níveis

| Nível | `team_id` | `user_id` | Quem cria |
|---|---|---|---|
| Organização | NULL | NULL | Diretor / Gerente |
| Equipe | preenchido | NULL | Diretor / Gerente / Coordenador |
| Individual | NULL | preenchido | Qualquer um para si mesmo |

### Funil Individual do Corretor

Na criação da meta individual, o corretor preenche:
- VGV desejado (`target_vgv`)
- Ticket médio das unidades (`avg_ticket`)
- % de comissão (`commission_pct`)

O sistema calcula automaticamente:
```
goal_units = target_vgv / avg_ticket
// Taxas de conversão aplicadas para estimar o funil:
goal_closings      = goal_units
goal_appointments  = goal_closings * 3
goal_simulations   = goal_appointments * 2
goal_qualifications = goal_simulations * 2
goal_prospects     = goal_qualifications * 3
goal_calls         = goal_prospects * 5
```

O corretor preenche `goal_daily_entries` diariamente com o realizado em cada etapa.

---

## Cruzamento Renda ↔ Empreendimento

Quando um lead é cadastrado ou sua renda é atualizada:
1. Busca `properties` onde `min_income <= lead.income <= max_income` e `active = true`
2. Retorna sugestões de empreendimentos compatíveis no radar do lead

---

## Relatórios disponíveis

- Vendas por período (filtro: data início / fim)
- VGV por empreendimento
- Vendas por faixa de renda do cliente
- Vendas por faixa etária
- Ranking por equipe
- Ranking por gerência
- Ranking por corretor

Todos os relatórios têm como base a tabela `sales` + JOINs com `leads`, `properties`, `users`, `teams`.

---

## Design System

Inspirado no Airbnb — clean, acolhedor, tipografia forte, vermelho coral icônico.

### Cores

```css
/* Brand */
--brand:       #FF385C;   /* principal — botões, destaques, score IA */
--brand-dark:  #E31C5F;   /* hover do brand */
--brand-light: #FF6B81;   /* versão clara */
--brand-bg:    #FFF0F2;   /* fundo de badges brand */

/* Neutros (quentes, não frios) */
--neutral-900: #222222;   /* texto principal */
--neutral-600: #484848;   /* texto secundário */
--neutral-400: #767676;   /* texto muted / labels */
--neutral-200: #DDDDDD;   /* bordas */
--neutral-100: #F7F7F7;   /* superfície de cards internos */

/* Fundo da aplicação */
--page-bg:     #F7F5F3;   /* warm gray — fundo de todas as páginas */

/* Semânticas */
--success:     #008A05;
--warning:     #C45800;
--info:        #0070F3;
--danger:      #D93B30;

/* Semânticas — backgrounds (badges, banners) */
--success-bg:  #E8F5E9;
--warning-bg:  #FFF3E0;
--info-bg:     #EBF5FF;
--danger-bg:   #FFEBEE;
```

### Tipografia

**Fonte:** `Plus Jakarta Sans` (Google Fonts)

```css
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&display=swap');
font-family: 'Plus Jakarta Sans', sans-serif;
```

| Uso | Tamanho | Peso |
|---|---|---|
| Título de página | 28px | 600 |
| Título de seção | 20px | 600 |
| Body strong | 16px | 500 |
| Body muted | 14px | 400 |
| Caption / label | 12px | 400 |
| Badge / tag | 11–12px | 500 |

### Border radius

| Elemento | Raio |
|---|---|
| Badges / pills | 50px |
| Botões | 8px |
| Inputs | 12px |
| Cards | 16px |

### Bordas

Sempre `0.5px solid #DDDDDD` (var(--neutral-200)) em cards e inputs em repouso.
Em foco/hover de input: `1.5px solid var(--brand)`.

### Botões

```css
/* Primário */
background: var(--brand); color: white; border-radius: 8px; font-weight: 500;

/* Secundário */
background: transparent; color: var(--neutral-900);
border: 1.5px solid var(--neutral-900); border-radius: 8px;

/* Ghost */
background: transparent; color: var(--neutral-600);
border: 0.5px solid var(--neutral-200); border-radius: 8px;
```

### Badges de status do funil

```css
Novo:         bg #EBF5FF  · color #0070F3
Contato:      bg #F3E8FF  · color #7C3AED
Qualificação: bg #FFF0F2  · color #E31C5F
Simulação:    bg #FFF7E0  · color #B45309
Agendamento:  bg #FFF3E0  · color #C45800
Negociação:   bg #FFF0F2  · color #FF385C
Ganho:        bg #E8F5E9  · color #008A05
Perdido:      bg #FFF3E0  · color #C45800
```

### Estrutura visual das páginas

```
background: var(--page-bg)  →  #F7F5F3 (warm gray em todas as páginas)
  └── cards: background white, border-radius 16px, border 0.5px #DDDDDD
        └── elementos internos: background #F7F7F7, border-radius 12px
```

### Layout e navegação

- **Menu:** lateral fixo no desktop (`lg:`), ícones flutuantes no bottom em mobile
- **Mobile first** — toda tela pensada primeiro para 375px
- **UI base:** Tailwind CSS + shadcn/ui

### Breakpoints

| Breakpoint | Largura | Contexto |
|---|---|---|
| base | 0px+ | Mobile (prioridade) |
| `sm` | 640px+ | Mobile grande |
| `md` | 768px+ | Tablet |
| `lg` | 1024px+ | Desktop |

### Checklist por tela nova

- [ ] Funciona em 375px (iPhone SE)?
- [ ] Touch targets ≥ 44px?
- [ ] font-size dos inputs ≥ 16px (evita zoom no iOS)?
- [ ] Sem overflow horizontal?
- [ ] Navegação acessível com o polegar (bottom nav no mobile)?

---

## Convenções de Código

- TypeScript `strict: true` em todo o projeto
- Nomes de domínio em **português** (`lead`, `corretor`, `meta`, `empreendimento`)
- Nomes de infra em **inglês** (`service`, `repository`, `controller`, `dto`, `guard`)
- Sempre validar input: `class-validator` no NestJS, `Zod` no Next.js
- Repository nunca contém lógica de negócio
- Service nunca acessa Prisma diretamente
- Sempre incluir `organization_id` nos filtros de query (nunca esquecer o tenant)

---

## Variáveis de Ambiente

```env
# Backend
DATABASE_URL=              # Neon PostgreSQL
REDIS_URL=                 # Upstash Redis
JWT_SECRET=
FRONTEND_URL=              # Origens do frontend liberadas no CORS: uma ou várias separadas por vírgula (ver "CORS")
GEMINI_API_KEY=            # Chave do sistema (vale quando a organização não usa chave própria)
GEMINI_MODEL=              # Opcional. Padrão do código: gemini-1.5-flash (descontinuado pelo Google: definir um atual)
INTEGRATIONS_ENC_KEY=      # 32 bytes em base64: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
API_PUBLIC_URL=            # Endereço público do backend, com https:// e sem barra no final (URL do webhook do Google Ads)
SUPER_ADMIN_EMAILS=        # E-mails do painel /admin, separados por vírgula (comparados em minúsculas)
PUBLIC_SIGNUP_ENABLED=     # true liga o cadastro público (POST /organizations/onboarding). Padrão: desligado (403)
TERMS_VERSION=             # Versão dos termos gravada no aceite do cadastro público. Padrão: 1.0
ASAAS_API_KEY=             # Chave da API do Asaas (cabeçalho access_token). Nunca vai para log
ASAAS_ENV=                 # production usa api.asaas.com; qualquer outro valor (padrão), o sandbox
ASAAS_WEBHOOK_TOKEN=       # authToken do webhook no Asaas (cabeçalho asaas-access-token). Sem ele, todo webhook dá 401
APP_PUBLIC_URL=            # Endereço do front, sem barra no final (retorno do pagamento: /assinatura/retorno)
RESEND_API_KEY=
ONESIGNAL_APP_ID=
ONESIGNAL_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Frontend
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_SUPPORT_PHONE= # WhatsApp do suporte com DDD (botão "Falar com o suporte"); sem ele o botão some
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

---

## Estado Atual — Frontend Implementado (mockado, sem backend)

> Esta seção documenta o que **já existe em código** em `imob-front/crm-imob-front`, para servir de baseline
> entre sessões. As seções acima (Módulos NestJS, `schema.sql`, etc.) continuam sendo o **plano** de backend —
> nada disso foi implementado ainda. Todo o frontend hoje roda 100% sobre dados mockados por feature
> (`mock-data.ts`); "salvar" em qualquer formulário só faz `console.log(data)` e fecha o modal.

### Stack real em uso no frontend

Difere em alguns pontos do planejado na tabela "Stack Tecnológica" acima:

| Camada | Tecnologia real |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) + React 19 |
| UI primitives | `@base-ui/react` (não Radix puro) — Dialog, Sheet, Menu, Tabs, Avatar, Button, Badge em `src/components/ui/`, no padrão shadcn |
| Estilo | Tailwind CSS v4 via `@theme inline` em `globals.css` — **não existe** `tailwind.config.ts` |
| Formulários | `react-hook-form` + `zod` (`zodResolver`) em todo formulário complexo |
| Máscaras | `react-imask` (`IMaskInput` via `Controller`) — telefone, CPF, CEP, moeda BRL |
| Autocomplete de endereço | ViaCEP (`https://viacep.com.br/ws/{cep}/json/`) via `axios`, hook `useAddressLookup` |
| Ícones | `lucide-react` |
| Gráficos | `recharts` — usado em `/relatorios` (AreaChart, BarChart, PieChart), sempre dentro de `ResponsiveContainer` |
| Toast | `src/components/ui/toast.tsx` (Toast do `@base-ui/react`) — `<Toaster>` montado no `RootLayout`; disparar com `toast.add({ title, type })` |
| Estado global / data fetching | `zustand` e `@tanstack/react-query` instalados mas **sem uso real** — tudo é mock local em memória |

### Estrutura de pastas real

```
src/
  app/
    (auth)/login/page.tsx        → UI completa + validação zod; login é mockado (delay + console.log)
    (dashboard)/
      layout.tsx                 → Sidebar (desktop) + BottomNav (mobile)
      dashboard/page.tsx
      leads/page.tsx
      empreendimentos/page.tsx
      metas/page.tsx
    layout.tsx                   → RootLayout, fonte Plus Jakarta Sans, suppressHydrationWarning no <body>
    page.tsx                     → redirect('/dashboard')
  components/
    layout/                      → Sidebar, BottomNav
    ui/                          → primitives estilo shadcn sobre @base-ui/react
  features/
    leads/                       → kanban, list view, filtros, card, dialog de cadastro (4 abas)
      lead-form/                 → schema zod, options, masks, tabs, tags-input
      components/detail/         → página de detalhe do lead (tabs, sidebar, tarefas, timeline)
    empreendimentos/             → grid/list de imóveis, cards, dialogs (empreendimento + revenda)
      property-form/             → equivalente ao lead-form, para imóveis
    metas/                       → metas em 3 níveis, funil individual, ranking
    tarefas/                     → lista + calendário, encadeamento, modal de conclusão reutilizável
      components/                → complete-task-modal.tsx (usado também em leads/detail)
    equipe/                      → equipes, membros, hierarquia (Sheet), cadastro de membro/equipe
    relatorios/                  → gráficos recharts (VGV, ranking, funil de origem), histórico de vendas
  lib/utils.ts                   → cn(), formatCurrency(), getInitials(), daysSince()
  types/index.ts                 → fonte única de tipos do domínio no frontend
```

**Rotas implementadas:** `/`, `/login`, `/dashboard`, `/meu-dia`, `/leads`, `/leads/[id]`, `/empreendimentos`, `/metas`,
`/tarefas`, `/mensagens`, `/equipe`, `/relatorios`, `/cadencias`, `/documentos`, `/simulador` e a pública `/i/[token]`.

### Menu (Sidebar e sheet "Menu" do BottomNav)

- Nível principal: Dashboard, Meu dia, Leads, Tarefas, Empreendimentos, Simulador (todos os perfis, lista estática), Metas,
  Relatórios e, no fim, o grupo
  **Configurações** (Settings, expansível com ChevronDown). Os subitens ficam em `src/components/layout/settings-nav.ts`:

  | Subitem | Rota | Quem vê |
  |---|---|---|
  | Mensagens | `/mensagens` | todos |
  | Equipe | `/equipe` | todos (mesma regra de antes) |
  | Cadências | `/cadencias` | gerente ou superior (`canManageCadences`) |
  | Documentos | `/documentos` | gerente ou superior (`canManageDocuments`) |
  | Integrações | `/integracoes` | gerente ou superior (`canManageIntegrations`, ícone Plug) |
  | Etapas do funil | `/funil` | coordenador ou superior (`canManageFunnel`, ícone Columns3; fica antes de Cadências) |

- Sem nenhum subitem visível, o grupo some. O grupo fica destacado e abre sozinho em `/mensagens`, `/equipe` e `/cadencias`
  (`useSettingsGroup`), e também em `/documentos` e `/integracoes`; fora delas começa recolhido. As três páginas mostram "Configurações" em muted acima do título.
- **Hidratação:** a primeira renderização usa a lista completa e estática; o filtro por cargo (e o nome do usuário no rodapé
  do Sidebar) só entra depois de `useHydrated()`. O lint (react-hooks 7) não aceita `setState` em `useEffect`, por isso o
  "mounted" é o `useHydrated`.
- O botão "Cadências" no cabeçalho de Leads continua, só para gerente ou superior.
**Sem páginas de detalhe ainda:** `empreendimentos/[id]`.

### Padrão de formulário/modal (repetido em leads e empreendimentos)

Todo cadastro complexo segue o mesmo esqueleto — ao criar uma nova tela de cadastro, copie este padrão:

- `Dialog` do `@base-ui/react` (não `Sheet`) — centralizado, `max-w-2xl`, `max-h-[90vh]`, `flex flex-col`
- Header fixo (título + abas), conteúdo com `overflow-y-auto`, footer fixo (Anterior / Próximo / Salvar)
- Uma aba = um `FieldGrid` (grid 2 colunas, 1 coluna no mobile) de `FormField`
- Schema zod dividido por aba (`z.object({ aba1: ..., aba2: ... })`); `trigger()` valida só a aba atual antes de avançar
- Campos com máscara usam o componente genérico `MaskedInput` (Controller + `IMaskInput`)
- Campo de CEP sempre acompanhado de botão "Auto completar" (ViaCEP)
- **Armadilha conhecida:** select nativo "opcional" reporta `''` (não `undefined`) quando nada foi escolhido —
  `z.enum(...).optional()` sozinho falha a validação em silêncio. Usar o helper `optionalSelectEnum` (aceita
  `''` como valor válido) já presente em `lead-form/schema.ts` e `new-property-dialog.tsx`.

Referências: `src/features/leads/new-lead-dialog.tsx` (4 abas) e
`src/features/empreendimentos/new-development-dialog.tsx` / `new-property-dialog.tsx` (2 abas cada).

### Tipos do domínio

`src/types/index.ts` é a fonte única de tipos do frontend (não é gerado a partir de `schema.sql`). Entidades
já tipadas: `Organization`, `Team`, `User`, `FunnelStage`, `Lead`, `Task`, `Property`, `Sale`, `Goal`,
`GoalDailyEntry`, `Interaction`, `Document`, `LeadTag`, `MessageTemplate`, `DailyActivity`, `SaleStatusHistory`.

Pontos de atenção:
- `Property` serve tanto `kind: 'empreendimento'` quanto `kind: 'revenda'` — `status: PropertyStatus` é um
  union combinado (`disponivel | reservado | vendido` para revenda + `lancamento | em_obras | pronto_morar |
  entregue | esgotado | suspenso` para empreendimento); cada feature usa só o subconjunto relevante
  (`DEVELOPMENT_STATUS_META` / `RESALE_STATUS_META` em `features/empreendimentos/constants.ts`)
- `Lead.urgency?: LeadUrgency` e `Lead.tags?: LeadTag[]` — exibidos no kanban (badge de urgência colorido +
  chips de tag, máx. 2 visíveis + contador)
- `Task` tem campos aditivos `nextTaskType/nextTaskTitle/nextTaskDaysAfter` (template da tarefa seguinte
  quando `hasNextTask = true`, usado pelo modal de conclusão)
- `Sale` tem campos aditivos `status: SaleStatus`, `leadName?`, `teamName?` (snapshot conveniente para tabelas,
  sem precisar de JOIN no mock) — usado em `/relatorios`
- Regra "nenhum `any`" é seguida à risca em todo o frontend

### Design system — implementação real

Os tokens `--brand`, `--neutral-*`, `--success/warning/info/danger` do "Design System" abaixo estão vivos em
`src/app/globals.css` (bloco `@theme inline`) e viram classes Tailwind automaticamente (`bg-brand`,
`text-neutral-400` etc). Os `-bg` (ex.: `--success-bg`) **não** são tokens Tailwind — são usados como valor
arbitrário (`bg-[#E8F5E9]`) direto no componente que precisa.

Convenção de badge (kanban, status de imóvel, urgência de lead): objeto `{ label, bg, text }` por valor de
enum, renderizado com `style={{ backgroundColor, color }}` — não usa o componente `Badge` genérico de `ui/`.

---

## Metas — regras atuais

- **Registros diários:** `goal_daily_entries` é a fonte oficial do funil. Um registro por meta, usuário e dia; salvar
  de novo substitui o total do dia. `daily_activities` está **sem uso** (só aparece em `prisma/reset.ts`) e não deve
  receber código novo.
- **Datas:** no front, `toLocalISODate()` de `src/lib/date.ts` (nunca `toISOString()` para montar dia). No back,
  `toDateOnly()` para colunas `@db.Date` e `businessDayBounds()` para filtrar colunas com horário pelo dia de
  America/Sao_Paulo, ambos em `src/common/utils/date.ts`.
- **Dia do registro:** o modal aceita qualquer dia de `periodStart` até hoje (ou até `periodEnd`, em meta encerrada) e
  a API rejeita o resto. Dia com registro salvo mostra o salvo; sem registro, o preenchimento automático.
- **Editar e excluir meta:** mesma regra, em `canManageGoal` (`goals.service.ts`) e `canEditGoal` (`features/metas/api.ts`).
  A exclusão é lógica (`active = false`): meta inativa responde 404 em todas as rotas e não entra em listas nem recálculos.
- **Histórico de etapas:** `lead_stage_history` recebe uma linha em `updateStage`, `markAsLost` e na criação de lead
  com etapa. `toStageName` guarda o nome normalizado (sem acento, minúsculo) e alimenta `GET /goals/auto-fill`, que
  conta leads distintos por etapa.
- **Taxas de conversão:** `Goal.conversionRates` (JSON) gera o funil de meta individual de VGV. Vazio usa o padrão
  3 / 2 / 2 / 3 / 5, equivalente aos multiplicadores 3, 6, 12, 36 e 180. Cada etapa arredonda para cima, igual em
  `goals.service.ts` e `features/metas/calculations.ts`.
- **Progresso:** `GET /goals/:id/summary` devolve `progress` conforme `Goal.type` e `pace`. O funil só existe em meta
  individual de VGV.

---

## Mensagens de WhatsApp — regras atuais

- **Módulo:** `message-templates` no backend, `features/mensagens` e `/mensagens` no front. Modelo público é da
  organização; privado só aparece para o dono. Sem nenhum modelo na organização, o `GET` cria os 7 padrão (`userId` nulo).
- **Permissão:** compartilhar exige coordenador ou superior. O dono edita e exclui o modelo privado; público, só gerente
  ou superior (`assertCanManage` e `canManageTemplate`).
- **Variáveis:** `{{nome}}`, `{{primeiro_nome}}`, `{{empreendimento}}`, `{{corretor}}`, `{{telefone_corretor}}`,
  `{{imobiliaria}}` e `{{saudacao}}` (horário de America/Sao_Paulo). Variável vazia ou desconhecida fica no texto e vai em
  `missing`; o botão de abrir fica desabilitado enquanto restar `{{...}}`.
- **Duas implementações do render (front e back), mesmas fixtures:** o texto é montado no navegador por
  `renderTemplateLocal` (`src/features/mensagens/utils/render-template.ts`), espelho de `render-template.ts` do backend
  (mesma regex, passada única, variável vazia ou desconhecida fica no texto e entra em `missing`). As duas seguem os casos de
  `src/features/mensagens/utils/render-fixtures.ts` (testes com vitest: `npm test`); ao mudar uma regra, mudar nos dois
  lados e nas fixtures. **O front é a fonte da prévia:** escolher um modelo abre o modal na hora, sem chamada de render.
- **Contexto das variáveis (`useMessageContext`):** nome do lead que está na tela; imóvel = primeiro vinculado, de
  `GET /leads/:id` (chave `['lead', id]`, a mesma do detalhe, silenciosa, 60 s; buscada ao abrir o seletor); corretor,
  telefone do corretor e imobiliária de `GET /auth/me` (`['me']`, 30 min), com fallback para a store.
- **Servidor só quando necessário:** `{{documentos_pendentes}}` depende do checklist, então o modal pede
  `render-free` só com essa variável e troca no texto. Falhou: o texto local continua, a variável fica destacada e aparece
  "Não consegui buscar os documentos pendentes. Complete o texto à mão ou tente de novo" com "Tentar de novo". Simulador e
  "Pedir documentos pendentes" seguem a mesma regra. "Copiar texto" nunca depende do servidor.
- **Registrar interação ao abrir o WhatsApp:** "Abrir no WhatsApp" abre o wa.me de forma síncrona, no clique
  (`openWhatsAppAndLog`), e só depois chama `send-log` (ou `send-log-free`, na mensagem livre), que cria a interação
  `whatsapp`, atualiza `lastContactAt` e conta no preenchimento automático de ligações. Se o registro falhar, nada é
  desfeito: toast "WhatsApp aberto, mas não consegui registrar a interação" com a ação "Registrar agora" (repete com o mesmo
  texto), e o erro original só no `console.error`. Copiar texto e "Abrir sem mensagem" não registram.
- **Número:** sempre pelo helper `whatsappUrl` de `src/lib/whatsapp.ts`.

---

## Meu dia — regras atuais

- **Módulo:** `my-day` no backend (só leitura, sem tabela própria), `features/meu-dia` e `/meu-dia` no front. `GET /my-day`
  devolve `{ viewingUser, summary, items }` e `GET /my-day/summary` só o resumo, usado no badge do menu. O resumo conta
  todos os itens, não só os devolvidos.
- **Filtro por motivo (chips):** `GET /my-day?reason=<código>` (um dos seis códigos da tabela abaixo) filtra a fila inteira no
  servidor **antes** do `limit` (padrão 40, máximo 100), mantendo a ordem por pontuação; o `summary` é sempre de todos os itens
  (contadores dos chips não mudam). No front, o chip entra na `queryKey` (`['my-day', scope, filtro, limit]`) e no parâmetro;
  trocar de chip volta o limit para 40, e o "Carregar mais" usa o contador do chip ativo. Antes o filtro era só no cliente e
  itens de pontuação menor (ex.: tarefa de hoje, 70) ficavam além dos 40 carregados.
- **Limites:** todos em `src/modules/my-day/my-day.config.ts`. Dias sem contato: 3 no geral, 2 em Simulação, Agendamento e
  Negociação, 1 com urgência imediata. Primeiro contato: 15 minutos de carência. Máximo de 100 itens e 500 leads lidos.
- **Pontuação** (`my-day.scoring.ts`): a maior entre os motivos, mais os bônus.

  | Motivo | Quando | Pontos |
  |---|---|---|
  | `tarefa_vencida` | Tarefa antes do início de hoje | 100 + min(dias, 10) × 2 |
  | `primeiro_contato` | Nunca contatado, passada a carência | 90 |
  | `urgencia_imediata` | `imediato` e sem contato no limite | 85 |
  | `tarefa_hoje` | Tarefa de hoje | 70 (+10 se o horário passou) |
  | `sem_contato` | Dias sem contato no limite da etapa | 50 + min(dias, 15) |
  | `sem_proxima_tarefa` | Nenhuma tarefa pendente no lead | 45 |

  Bônus: `imediato` +20, `um_mes` +10, `tres_meses` +5, etapa avançada +10. Faixas: 85 ou mais é `agora`, 60 a 84 é `hoje`,
  abaixo disso `atencao`. Empate ordena por `interestValue`.
- **"Sem contato" é uma regra só** (`src/modules/my-day/contact-rule.ts`), usada pelo Meu dia e pelo alerta do Dashboard
  (`leadsWithoutContact` no `getDashboard`): dias corridos em America/Sao_Paulo desde `lastContactAt` ou, sem contato, desde
  `createdAt`; entra quem chegou ao limite da etapa (3, ou 2 nas avançadas). Lead criado hoje nunca entra. O dashboard pré-filtra
  no banco (`staleCandidateWhere`, junto de `openLeadWhere` num `AND`) e confere o limite em memória (`isWithoutContact`). A regra
  anti-ruído abaixo (tarefa futura) só vale no Meu dia.
- **Regra anti-ruído:** lead com tarefa pendente de data futura não gera `sem_contato` nem `sem_proxima_tarefa`, de qualquer
  responsável. `urgencia_imediata` e `primeiro_contato` continuam valendo.
- **Quem entra:** tarefas pendentes do usuário e leads dele, sempre fora de Ganho e Perdido (status ou etapa). Tarefa de lead
  encerrado fica só em `/tarefas`. Lead de outro corretor entra apenas pela tarefa atribuída ao usuário.
- **Ver como:** corretor só vê a si mesmo, coordenador a própria equipe, gerente e diretor a organização toda. Quem age na
  tela de outro cria a tarefa em nome do dono da fila.
- **Concluir tarefa (`TasksService.complete`):** com lead e tipo `ligacao`, `whatsapp`, `email`, `visita` ou `reuniao`, atualiza
  `lastContactAt`. Com texto e tipo `ligacao` ou `whatsapp`, cria também a interação, que soma em "Registrar atividades".
  Sem texto não cria, para não inflar as contagens. Reconcluir uma tarefa não repete nada disso.
- **Cache:** depois de qualquer ação que mude tarefa, contato ou etapa, chamar `invalidateMyDayQueries`. O badge não usa
  `useAuthStore`, para não quebrar a hidratação; na página, o que depende de usuário ou horário espera `useHydrated`.

---

## Cadências — regras atuais

- **Módulo:** `cadences` no backend (tabela `stage_cadence_steps`), `features/cadencias` e `/cadencias` no front.
  `GET /cadences` devolve as etapas em ordem com seus passos (por `orderIndex`, a ordem arrastada na tela, depois
  `offsetDays`) e é liberado para todos. `POST/PATCH/DELETE /cadences/steps` exigem gerente ou superior (`@Roles('gerente')`
  e `canManageCadences`). Máximo de 8 passos por etapa; a etapa de um passo não muda depois de criado; passo novo entra no
  fim da etapa.
- **Outros endpoints:**

  | Endpoint | Quem | O que faz |
  |---|---|---|
  | `GET /cadences/lead/:leadId` | quem vê o lead (`assertCanViewLead`) | `{ stage, steps, tasks }`: etapa atual, passos ativos e tarefas automáticas dela (qualquer status, com `assignee`) |
  | `POST /cadences/lead/:leadId/reapply` | quem vê o lead | Cria só os passos sem tarefa pendente, não cancela nada. `{ created }` |
  | `POST /cadences/stages/:stageId/apply-existing` | gerente+ | `{ dryRun }`. Leads ativos da etapa, com dono, sem tarefa pendente do passo. Prévia devolve `{ leads, tasksToCreate }`; sem `dryRun`, grava tudo numa transação e devolve também `created` |
  | `PATCH /cadences/steps/reorder` | gerente+ | `{ stageId, orderedIds }`, exatamente os passos da etapa (sem faltar, sobrar ou repetir) |

- **Limite:** no máximo 300 tarefas por aplicação (`MAX_TASKS_PER_APPLY`); acima disso, 400 "Muitas tarefas de uma vez.
  Aplique por partes." já na prévia.
- **Tarefas:** `GET /tasks?auto=true|false` filtra pela origem (filtro "Origem" em `/tarefas`). O `PATCH /tasks/:id` edita
  tarefa automática, mas descarta `autoGenerated`, `cadenceStageId` e `cadenceStepId` do corpo.
- **Detalhe do lead:** seção "Cadência" (`cadence-card.tsx`, abaixo de "Próxima tarefa"), query `['cadence-lead', id]`.
  `invalidateMyDayQueries` também invalida `cadence-lead`; ações da tela de cadências usam `invalidateCadenceQueries`.
- **Passos padrão:** organização com zero passos recebe os padrão (`default-steps.ts`) no `GET /cadences` e antes de qualquer
  mudança de etapa (`ensureDefaults`, com advisory lock para não duplicar). Associados pelo nome normalizado da etapa;
  etapa ausente é ignorada. Excluir todos os passos faz os padrão voltarem: para desligar, desative os passos.

  | Etapa | Passos |
  |---|---|
  | contato | +2 WhatsApp "Follow-up: retomar conversa com {{primeiro_nome}}" |
  | qualificacao | +1 ligação "Confirmar renda e coletar documentos…", +3 WhatsApp "Cobrar documentos pendentes…" |
  | simulacao | +1 WhatsApp "Enviar a simulação e tirar dúvidas…", +3 ligação "Retorno da simulação: {{nome}}" |
  | agendamento | +1 ligação "Confirmar o horário da visita…", +3 WhatsApp "Pós-visita: ouvir o feedback…" |
  | negociacao | +1 ligação "Acompanhar a proposta…", +3 ligação "Fechar pendências…" |
  | ganho | +30 WhatsApp "Pós-venda: pedir indicação a {{primeiro_nome}}" |

- **Quando aplica:** `CadencesService.applyOnStageChange(tx, …)`, na mesma transação do `lead_stage_history`. Chamado em
  `updateStage`, no `update()` genérico quando muda `funnelStageId`, na criação de lead (`fromStageId` nulo) e em
  `markAsLost` (`toStageId` nulo: só cancela, não cria). `PATCH /leads/:id/stage` devolve o lead mais `cadence: { created, cancelled }`.
- **Todo lead novo cai numa etapa:** `POST /leads` sem `funnelStageId` usa a etapa de menor `orderIndex` da organização
  (etapa informada de outra organização: 404). Organização sem etapas: lead sem etapa, sem histórico e sem cadência. Na
  mesma transação: lead, histórico e `applyOnStageChange` (nada a cancelar). Tarefas para o `ownerId` do lead (que já cai em
  quem criou, sem responsável no corpo). A resposta ganhou `cadence: { created, cancelled }` (acréscimo). No front, o toast
  vira "Lead criado. Criei N tarefas de acompanhamento." (`createdLeadToastTitle`) e `invalidateMyDayQueries` invalida
  `tasks`, `my-day` e `my-day-summary`. O botão "+" do celular abre o mesmo formulário de `/leads`, e a entrada por
  integração (`LeadIntakeService`) já fazia o mesmo.
- **Cancelamento:** se a etapa mudou, tarefas do lead com `status = 'pendente'`, `autoGenerated = true` e `cadenceStageId`
  diferente da etapa nova viram `cancelada`, com `completionNotes` "Cancelada automaticamente: o lead mudou de etapa".
  Tarefas manuais e concluídas nunca são tocadas.
- **Criação e duplicidade:** um passo `active` vira uma tarefa com `assignedTo = lead.ownerId` (ou quem moveu, sem dono),
  `createdBy` = quem moveu, `autoGenerated`, `cadenceStageId` e `cadenceStepId`. Se já existe tarefa pendente do lead com o
  mesmo `cadenceStepId`, o passo é pulado. `cadenceStepId` não tem chave estrangeira: excluir o passo não mexe nas tarefas.
- **Data (`cadence-date.ts`):** dia de hoje em America/Sao_Paulo + `offsetDays`, no `dueTime`. Com `skipWeekends`, sábado e
  domingo vão para segunda. `offsetDays = 0` com horário já passado vira agora + 30 minutos. Título aceita `{{nome}}` e
  `{{primeiro_nome}}` (via `renderTemplate`). A prévia do formulário usa a mesma conta em `features/cadencias/constants.ts`.
- **Front:** os quatro caminhos de mudança de etapa passam por `useMoveLeadToStage`, e a venda por `StageMoveProvider`; os
  dois montam o toast com `cadenceToastDescription`. Chip `AutoTaskChip` (Zap) em lista, calendário (só ícone), detalhe da
  tarefa, aba de tarefas do lead e Meu dia. Kanban mostra um Info com os passos ativos (`['cadences']`, staleTime 5 min) num
  Popover que abre no toque e no hover.

---

## Avisos e métricas — regras atuais

- **Data não útil (`src/lib/feriados.ts`):** `feriadosNacionais(ano)` (9 fixos, inclusive 20/11, mais Carnaval segunda e terça,
  Sexta-Feira Santa e Corpus Christi a partir da Páscoa de Meeus) e `verificarDiaNaoUtil(data)` → `null` ou
  `{ tipo: 'sabado' | 'domingo' | 'feriado', nome? }` (feriado tem precedência). `NonBusinessDayWarning`
  (`src/components/non-business-day-warning.tsx`) mostra a faixa âmbar "Essa data cai num sábado. Quer manter?" abaixo do campo:
  nova tarefa (as duas), concluir com próxima, "Escolher data" do Agendar retorno e prévia de Cadências. Nas opções rápidas
  (Adiar e Agendar retorno do Meu dia) o aviso é o nome curto em âmbar ao lado da opção. **Só aviso:** não bloqueia, não pede
  confirmação e não muda o cálculo automático (`skipWeekends` por passo continua como está).
- **Relatórios — contato (`GET /reports/contact-activity?startDate&endDate`):** `interactions` = linhas de `interactions` com
  `occurredAt` no período (toda a timeline, inclusive anotações manuais); `contactRate` = leads com ao menos uma interação no
  período ÷ leads ativos no período (não arquivados e criados até o fim do período), uma casa decimal. Dias inclusivos em
  America/Sao_Paulo; visibilidade igual ao dashboard. Tooltip com a fórmula (`InfoHint`). Registrar interação invalida
  `['reports-contact-activity']` (via `invalidateMyDayQueries`).
- **Compatível pela renda:** `GET /properties/income-coverage/:income` → `{ matching, withoutIncomeRange }` (mesma regra do
  income-match, sem o limite de 10; sem faixa = `minIncome` ou `maxIncome` nulo). O cartão Financeiro mostra "Compatível com N
  imóveis pela renda" (texto, independente dos imóveis vinculados) e, com zero, quantos ficam fora sem faixa, com link para
  `/empreendimentos`. O "Imóvel de referência" tem `InfoHint` com os percentuais de `GET /simulations/config` (nunca fixos no front).
- **Duplicidade de telefone:** o 409 mostra a etapa atual (`funnelStage.name`); sem etapa, o status (`duplicatePhoneMessage`).
- **Cidades:** `GET /properties/cities` (distintas, só ativos, sem repetir grafia por maiúsculas, ordem pt-BR) alimenta o
  `SearchableSelect` do filtro de imóveis (`['properties', 'cities']`); a comparação do filtro ignora maiúsculas.
- **Formulários:** asterisco só no que impede salvar; o globo (`portal` no `FormField`, legenda `RequiredLegend`) marca o que só
  os portais exigem. Na revenda, o pontinho vermelho das abas vem de obrigatório vazio, formato inválido e, só com "Publicar nos
  portais" ligado, do checklist. Lead, revenda e empreendimento mostram `MissingFieldsHint` ("Falta preencher: origem, tipo de
  atendimento") acima do Salvar desabilitado, com os rótulos da tela (`leadMissingLabels`, `resaleMissingFields`).

## Cadastro rápido, arquivados, remoção (LGPD) e timeline — regras atuais

- **Migration `anonimizar_lead` (aditiva, aplicar antes do deploy da API):** `leads.anonymized_at`, `leads.anonymized_by` e
  `organizations.default_lead_source` (nulo = "indicacao").
- **Cadastro rápido:** `QuickLeadDialog` (`features/leads/quick-lead/`), montado uma vez no layout do painel e aberto por
  `useQuickLeadStore().openQuickLead()`: "+" do celular (item "Novo lead"), topo de Leads, Meu dia e Dashboard vazio. Pede nome,
  telefone e origem (padrão de `GET /organizations/me/lead-defaults`), manda `intent: 'compra'`, mostra o 409 de telefone
  repetido no próprio campo e abre a ficha ao salvar. "Novo lead" completo fora de /leads usa `requestFullForm()` (a tela de
  Leads abre o formulário ao montar). Origem padrão em Configurações → Cadastro de leads (`/origem-leads`, gerente ou superior;
  `PATCH /organizations/me/lead-defaults`). Não usar rota começando com `/cadastro`: o middleware trata como pública.
- **Arquivados e desativados:** `GET /leads?archived=true` (arquivados e removidos) e `PATCH /leads/:id/restore` (não recria
  tarefas; removido não volta). `GET /properties?inactive=true` e `PATCH /properties/:id/restore` (coordenador+; só
  `active = true`, `sold` fica). Telas: botão "Arquivados" em Leads (`ArchivedLeadsList`) e "Desativados" em Imóveis
  (`InactivePropertiesList`).
- **Remoção por anonimização (`POST /leads/:id/anonymize`, só diretor):** `ANONYMIZED_FIELDS` (nome vira "Lead removido",
  telefone vazio, e-mail, documentos, filiação, naturalidade, nascimento, profissão, endereço, cônjuge, observações e IA
  nulos), `active = false`, `anonymizedAt`/`anonymizedBy`, tarefas pendentes canceladas. Vendas, interações e histórico de
  etapas ficam. Some de buscas (`anonymizedAt: null` com `search`) e listas; aparece só em Arquivados com o selo "Removido".
  Front: "Remover dados (LGPD)" no menu da ficha, com AlertDialog e a palavra `excluir`. **Não existe exclusão definitiva.**
- **Eventos do lead sem tabela própria** (`src/common/utils/lead-events.ts`): `lead_arquivado`, `lead_restaurado`,
  `lead_anonimizado`, `imovel_vinculado`, `imovel_desvinculado` em `billing_events`, com `data.leadId` e `data.userId`.
  **Nunca gravar nome ou telefone do lead na descrição** (a anonimização não volta a essa tabela). Vincular e desvincular
  agora conferem a organização do lead e do imóvel.
- **Timeline (`GET /leads/:id/timeline`, `buildLeadTimeline`):** interações, mudanças de etapa ("De X para Y"), tarefas criadas e
  concluídas (com a nota), imóvel vinculado e desvinculado, venda registrada e cancelada (`sale_status_history`), arquivar,
  restaurar e remover; mais recente primeiro. Front: `['lead-timeline', id]` (invalidada por `invalidateMyDayQueries`), filtro
  "Tudo | Só interações"; se o endpoint falhar, mostra as interações embutidas no lead.
- **Textos:** `pluralizar(n, singular, plural)` e `palavraNoPlural` (`src/lib/pluralizar.ts`) em todo contador (zero vai no
  plural). Score da IA mostra "O que falta para subir" (linhas de `aiNextSteps`); Preponentes tem `InfoHint`; o Simulador mostra
  as premissas (config ou ajuste avançado válido) acima do aviso de estimativa.
- **Hero da LP:** dentro de `[data-hero]` as peças só se deslocam (`lp-move`, `lp-nudge-x`), nunca partem de opacidade; o fade
  fica para baixo da dobra, sempre atrás de `.motion-ready` e de `prefers-reduced-motion: no-preference`.

## Etapas do funil — regras atuais

- **Funil do Dashboard:** `getDashboard` devolve em cada `funnelCounts` o `percent` = leads da etapa ÷ leads ativos (`totalLeads`),
  arredondado, 0 com total zero (`funnelPercent`). A barra usa o mesmo percentual.
- **Arquivar lead** (`DELETE /leads/:id`): na mesma transação, todas as tarefas pendentes do lead (automáticas e manuais) viram
  `cancelada` com `completionNotes` "Cancelada automaticamente: o lead foi arquivado"; concluídas não mudam. A resposta traz
  `cancelledTasks` (acréscimo), mostrado no toast. Não existe restauração de lead, e nada é recriado.
- **Tela:** `/funil` (Configurações → "Etapas do funil", ícone Columns3), **coordenador ou superior** (`canManageFunnel`, mesma
  regra do `@Roles('coordenador')` das rotas); quem não pode vê "Sem acesso". Também há o botão "Etapas do funil" no cabeçalho
  de `/leads` (só ícone no celular), ao lado de Cadências. Está na lista NetworkOnly do PWA. Código em `src/features/funil`.
- **Lista:** etapas na ordem do Kanban, arrastáveis (dnd-kit, alça visível; reordena na hora e salva com
  `PATCH /funnel-stages/reorder`, desfazendo se falhar). Cada linha: círculo da cor, nome, selo "Padrão", "N leads" e menu
  Editar, Mover leads (desabilitado sem leads) e Excluir (escondido nas padrão). "Nova etapa": nome, cor (paleta dos selos mais
  campo #RRGGBB) e posição (antes ou depois de uma etapa; sugere antes de Ganho). Query `['funnel-stages']`, a mesma do Kanban.
- **Backend (`src/modules/funnel-stages`, sem migration):**
  - `GET /funnel-stages` devolve em cada etapa `leadsCount` (leads ativos) e `cadenceStepsCount`, com dois `groupBy`.
  - `POST` cria na posição `orderIndex` (as etapas dessa posição em diante descem uma casa), sempre não padrão. Nome repetido
    (sem acento e sem maiúsculas) dá 409 "Já existe uma etapa com esse nome". Cor `#RRGGBB`, nome até 40.
  - `PATCH /:id` (`UpdateFunnelStageDto`, só `name` e `color`, inclusive nas padrão): `isDefault` e posição nunca mudam por
    aqui (antes o corpo não era validado).
  - `PATCH /reorder` (`ReorderStagesDto`): ids repetidos ou de outra organização dão 400; grava tudo numa transação.
  - Todas as rotas de escrita: coordenador ou superior.
- **Excluir (`DELETE /:id`):** padrão = 403; com leads **ativos** = 409 `{ code: 'STAGE_HAS_LEADS', count, message: 'Esta etapa
  tem N leads. Mova-os antes de excluir.' }`; funil com 2 etapas ou menos = 409 `MIN_STAGES`. Os passos de cadência dela saem
  junto, na mesma transação, e o corpo traz `removedCadenceSteps`. Leads arquivados que apontavam para ela ficam sem etapa
  (`onDelete: SetNull`).
- **Etapas de desfecho:** o nome normalizado (sem acento, minúsculas) `ganho` ou `perdido` é lido por `statusForStage`
  (leads) e pela regra de venda e de perda. **Renomear essas duas para outro nome dá 409** `{ code: 'STAGE_IS_TERMINAL',
  message: 'Esta etapa controla o registro de vendas e de perdas. Renomeá-la quebraria esse fluxo.' }`. Mudar só a forma
  (GANHO, Ganhô) e a cor é permitido. O front abre um diálogo explicando.
- **Mover leads (`POST /funnel-stages/:id/move-leads { toStageId }`, coordenador ou superior):** move todos os leads ativos da
  etapa para a de destino numa transação (`LeadsService.moveAllToStage`), cada um pelo mesmo `moveToStage` do `updateStage`:
  histórico de etapas, status e cadência de destino (cancela as automáticas pendentes da etapa antiga e cria as da nova).
  Mesma etapa = 400; etapa de outra organização = 404; **mais de 300 leads = 400 pedindo para mover por partes**
  (`MAX_MOVE_LEADS`). Devolve `{ moved, cadence: { created, cancelled } }` (aqui `created` é a **contagem** de tarefas, não a
  lista do `updateStage`).
- **Fluxo no front:** etapa com leads: "Excluir" abre direto o diálogo "Mover leads" (destino + "Mover e excluir", que chama
  move-leads e depois o delete; se o delete falhar depois de mover, o erro diz isso). Etapa vazia: AlertDialog que avisa quantos
  passos de cadência saem junto. Um 409 `STAGE_HAS_LEADS` (contagem velha) leva ao mesmo diálogo de mover. Depois de cada ação,
  `invalidateFunnelQueries` invalida `['funnel-stages']` e, via `invalidateCadenceQueries`, `['cadences']`, `['tasks']`,
  `['my-day']`, `['my-day-summary']`, `['leads']` e afins.

---

## Checklist de documentos — regras atuais

- **Upload ainda não existe.** O checklist só marca status; o model `Document` (arquivos) não é usado nem alterado por isto.
- **Models:** `DocumentRequirement` (`document_requirements`) é a lista padrão da imobiliária: `name`, `description`,
  `category` (`pessoal | renda | fgts | imovel | outro`), `holder` (`titular | conjuge`), `required`, `appliesWhen`
  (`always | has_fgts`), `orderIndex`, `active`. `LeadChecklistItem` (`lead_checklist_items`) é a cópia por lead, com `status`,
  `notes`, `receivedAt`, `approvedAt`, `updatedBy` e `requirementId` (sem FK; nulo = item avulso). Nome e descrição são cópia:
  renomear o padrão não mexe nos leads. `@@unique([leadId, requirementId, holder])` segura geração concorrente.
- **Padrão:** organização com zero exigências (contando as inativas) recebe as 11 de `default-requirements.ts`. Contar as
  inativas impede que os padrão voltem depois de a lista ser esvaziada de propósito. Excluir é só `active = false`; máximo de
  40 ativas.
- **Geração (`ensureChecklist`):** só na primeira abertura (lead sem nenhum item), no `GET /documents/lead/:leadId` e em
  `{{documentos_pendentes}}`. Usa só exigências ativas; `conjuge` exige `spouseName` ou `maritalStatus` `casado`/`uniao_estavel`;
  `has_fgts` exige `fgtsValue > 0`. `createMany({ skipDuplicates: true })`. Depois disso, mudanças no padrão só entram por
  `POST .../sync`, que acrescenta o que falta (requirementId + holder) e não remove nem altera nada.
- **Status:** `pendente | recebido | aprovado | recusado | dispensado`. `recebido` grava `receivedAt` se nulo; `aprovado` grava
  `approvedAt` e `receivedAt` se nulo; `pendente` limpa os dois; `recusado` e `dispensado` não mexem nas datas. Sempre grava
  `updatedBy` (PATCH e bulk). Regra em `checklist-rules.ts`.
- **Resumo:** `requiredTotal` (obrigatórios fora de `dispensado`), `requiredApproved`, `percent` (null sem obrigatórios) e
  `pendingRequired` (obrigatórios em `pendente` ou `recusado`). `GET /leads` e `GET /leads/:id` trazem `docs:
  { requiredTotal, requiredApproved, received, pendingRequired }` ou `null` sem checklist, via um `groupBy` por página.
- **Endpoints (`@Controller('documents')`):**

  | Endpoint | Quem |
  |---|---|
  | `GET /documents/requirements` (todas, ativas e inativas) | todos |
  | `POST`, `PATCH /:id`, `DELETE /:id` (desativa), `PATCH /reorder` em `/documents/requirements` | gerente+ |
  | `GET /documents/lead/:leadId` → `{ items, summary }`; `POST .../sync` → `{ created }` | quem vê o lead |
  | `POST /documents/lead/:leadId/items` (avulso, máx. 60 por lead); `POST .../bulk` (`{ ids, status }`, máx. 50) | quem vê o lead |
  | `PATCH /documents/items/:id` (`status`, `notes`; `name` só em avulso); `DELETE` só avulso ("Use ‘Dispensar’…") | quem vê o lead |

  Acesso pelo `LeadsService.assertLeadAccess(user, leadId)` (mesma regra do detalhe); itens carregam o lead e passam por
  `assertCanView`.
- **`{{documentos_pendentes}}`:** uma linha "• Nome" por obrigatório em `pendente`/`recusado` (" (cônjuge)" quando for), titular
  primeiro. Sem nenhum, a variável fica vazia e vai para `missing`. Só é calculada quando o texto contém a variável.
- **Front:** aba "Documentos" no detalhe (chip aprovados/obrigatórios) e cartão lateral (`documents-card.tsx`; `docs` nulo mostra
  "Checklist ainda não iniciado" e "Iniciar", que abre a aba e gera). Query `['lead-docs', id]`, só habilitada na aba; mudanças
  são otimistas e invalidam `['lead-docs', id]`, `['leads']` e `['lead', id]`. "Pedir documentos pendentes" usa o render-free e
  o `MessagePreviewDialog` (registra a interação). Chip "Docs 3/8" (`DocsChip`) no Kanban e na lista. Tela `/documentos`.

---

## Simulador — regras atuais

- **É só estimativa e não é salvo.** Nenhuma tabela: `POST /simulations/calculate` calcula e devolve. O aviso fixo da tela diz
  "Estimativa para atendimento. Não é aprovação de crédito: valores, prazo, juros e subsídio dependem da análise do banco."
- **Módulo:** `simulations` no backend (`simulation.config.ts`, `simulation.calculator.ts` puro e testado), `features/simulador`
  e `/simulador` no front. `GET /simulations/config` devolve padrões e limites. Liberado para todos os perfis.
- **Fórmula:**

  ```
  income         = renda + rendaConjuge (se informada)
  installment    = income × commitmentPct/100
  financing      = installment × termFactor
  referenceValue = financing ÷ (financingPct/100)
  coverage       = (useFgts ? fgts : 0) + ownResources + subsidy
  downTotal      = referenceValue − financing
  downRemaining  = max(0, downTotal − coverage)
  surplus        = max(0, coverage − downTotal)
  maxPurchase    = max(referenceValue, financing + coverage)
  ```

  Arredondado a 2 casas; renda ≤ 0 dá 400 "Informe a renda".
- **Parâmetros:** `commitmentPct` 30 (10 a 50), `termFactor` 108 (24 a 240), `financingPct` 80 (30 a 95), `nearMarginPct` 15;
  renda até 1.000.000. Fora da faixa, 400 (class-validator).
- **Avisos:** `fgts_nao_confirmado` (FGTS usado e `hasClt3Years === false`) e `renda_conjuge_somada`.
- **Imóveis:** ativos, não vendidos, `propertyStatus` nulo ou fora de `esgotado | suspenso | vendido` (o nulo é tratado à parte:
  o `notIn` do Prisma o excluiria). Preço: `startingPrice` (empreendimento, "a partir de") ou `price` (revenda, "valor"); sem
  preço, fica de fora. **Cabe** se P ≤ maxPurchase; **quase** se P ≤ maxPurchase × 1,15. Por imóvel: `financingUsed =
  min(financing, financingPct% × P)`, `downNeeded = P − financingUsed`, `downRemaining = max(0, downNeeded − coverage)`.
  `incomeMatch` = renda total entre `minIncome` e `maxIncome`. Cabe antes de quase, preço decrescente, até 12.
- **Front:** recálculo por `useQuery(['simulation', entradas])` com debounce de 400 ms, `keepPreviousData`, staleTime 60 s e
  `meta: { silent: true }`; o `GlobalLoading` ignora queries com `meta.silent`. No detalhe do lead: botão "Simular" no card
  Financeiro (Dialog; Sheet em tela cheia no celular) e a linha "Imóvel de referência: até R$ X" (query silenciosa, 5 min).
  "Salvar no cadastro" grava `income`, `fgtsValue` e `ownResources` (nunca a renda do cônjuge somada). "Cadastrar como lead"
  usa o store em memória `simulation-draft-store.ts` (nada financeiro na URL) e `NewLeadDialog initialValues`. Clicar num
  imóvel abre `/empreendimentos?abrir=<id>`. `POST /properties/:id/leads/:leadId` repetido devolve 409.

---

## Revenda e portais — regras atuais

- **Escopo:** só `kind = 'revenda'`. Empreendimentos não recebem os campos novos nem podem ser publicados (400).
- **Ainda não existem:** upload de fotos e envio do XML (VRSync) para os portais. `publishToPortals` só marca o imóvel
  como pronto; o item "Fotos (mínimo 5)" aparece com `ok: null` ("disponível na próxima etapa") e não conta.
- **Fonte única:** `src/modules/properties/portal.config.ts` (tipos, características, limites). O front lê tudo de
  `GET /properties/portal-config` (`usePortalConfig`, cache sem expiração) e não duplica regra. O tipo de imóvel do
  **lead** (interesse) continua com a lista antiga de `features/empreendimentos/constants.ts`.
- **Campos:** `areaM2` é a **área útil** e `lotAreaM2` a **área total** (a coluna não foi renomeada). `ownerId` é o
  **corretor responsável**; `sellerLeadId` é o **proprietário** (um lead da mesma organização, senão 400; relação
  `PropertySeller`, `onDelete: SetNull`). `features` guarda o valor em inglês aceito pelo portal.
- **Limites:** título de 10 a 100 caracteres, descrição de 50 a 3.000 e sem HTML (`/<[^>]*>/`), fotos mínimo 5,
  até 30 características sem repetição. A API recusa título acima de 100, descrição acima de 3.000 e HTML na descrição
  (400 "A descrição não pode conter HTML"), só em revenda. Salvar continua permitido com poucos campos: o modal exige
  tipo, título (3+), cidade e valor > 0.
- **Avaliação (`portal.readiness.ts`, pura):** tipo com `vrsync`; título; descrição; `price > 0`; CEP com 8 dígitos;
  UF com 2 letras; cidade e bairro; área (`lotAreaM2` se o tipo é `lot`, senão `areaM2`); quartos e banheiros conforme a
  regra do tipo (`required` exige o campo; 0 só vale em studio e kitnet; `hidden` não é avaliado).

  | Tipo | Portal (VRSync) | Área | Quartos | Banheiros | Andares |
  |---|---|---|---|---|---|
  | apartamento | Residential / Apartment | útil | obrigatório | obrigatório | sim |
  | casa | Residential / Home | útil | obrigatório | obrigatório | não |
  | casa_condominio | Residential / Condo | útil | obrigatório | obrigatório | não |
  | sobrado | Residential / Sobrado | útil | obrigatório | obrigatório | não |
  | cobertura | Residential / Penthouse | útil | obrigatório | obrigatório | sim |
  | flat | Residential / Flat | útil | obrigatório | obrigatório | sim |
  | kitnet | Residential / Kitnet | útil | opcional (vazio grava 0) | obrigatório | sim |
  | studio | Residential / Studio | útil | obrigatório (0 vale) | opcional | sim |
  | loft | Residential / Loft | útil | obrigatório | obrigatório | sim |
  | terreno | Residential / Land Lot | total | oculto | oculto | não |
  | chacara | Residential / Farm Ranch | total | obrigatório | obrigatório | não |
  | fazenda_sitio | Residential / Agricultural | total | obrigatório | obrigatório | não |
  | sala_comercial | Commercial / Office | útil | oculto | obrigatório | sim |
  | ponto_comercial | Commercial / Business | útil | oculto | opcional | não |
  | galpao | Commercial / Industrial | total | oculto | opcional | não |
  | outro | — (não publicável) | útil | opcional | opcional | não |

- **Características** (valor do portal → rótulo): Elevator Elevador · Pool Piscina · Private Pool Piscina privativa ·
  BBQ Churrasqueira · Gourmet Area Espaço gourmet · Party Room Salão de festas · Playground · Gym Academia · Sports Court
  Quadra poliesportiva · Sauna · Concierge 24h Portaria 24h · Security Camera Câmera de segurança · Electronic Gate Portão
  eletrônico · Intercom Interfone · Alarm System Sistema de alarme · Balcony Varanda · Barbecue Balcony Churrasqueira na
  varanda · Gourmet Balcony Varanda gourmet · Builtin Wardrobe Armário embutido · Kitchen Cabinets Armário na cozinha ·
  Planned Furniture Móvel planejado · Furnished Mobiliado · Cooling Ar condicionado · Heating Aquecimento · Solar Energy
  Energia solar · Pets Allowed Permite animais · Closet · Laundry Lavanderia · Backyard Quintal · Garden Area Jardim ·
  Lavabo · American Kitchen Cozinha americana · Home Office Escritório · Fireplace Lareira · Panoramic View Vista
  panorâmica · Corner Property Imóvel de esquina · Paved Street Rua asfaltada · Fenced Yard Condomínio fechado · Guest
  Parking Estacionamento para visitante · Bicycles Place Bicicletário · Electric Charger Carregador elétrico · Edicule
  Edícula · Pantry Despensa · Porcelain Porcelanato · Service Room Quarto de serviço · Slab Laje · Disabled Access Acesso
  para deficientes · Whirlpool Hidromassagem · Blindex Box Box blindex · Natural Ventilation Ventilação natural · High
  Ceiling Height Pé direito alto · Cold Floor Piso frio · Wood Floor Piso de madeira · Laminated Floor Piso laminado ·
  Vinyl Floor Piso vinílico · Walls Grids Muro e grade.
- **Publicar:** `publishToPortals = true` no create/update roda a avaliação (fotos fora) e devolve 400
  `{ message: 'Imóvel incompleto para os portais', missing: [...] }` se faltar algo. Desligar é sempre permitido.
- **Endpoints:** `GET /properties/portal-config`; `POST /properties/portal-readiness` (rascunho parcial, não grava;
  é o checklist ao vivo do modal, debounce de 500 ms, `meta: { silent: true }`); `POST /properties/ai/describe`.
  `findAll` e `findById` trazem `portal: { ready, missingCount }` nos imóveis de revenda (em memória) e `sellerLead`.
  `findAll` aceita `publishToPortals=true|false`, e os filtros entram num `AND` (busca e preço não se sobrescrevem mais).
  `PATCH /properties/:id` agora valida com `UpdatePropertyDto` (antes `Partial<>` passava sem validação).
- **IA (`POST /properties/ai/describe`):** qualquer perfil, mesmo modelo do score (`GEMINI_MODEL` em `ai.service.ts`).
  Recebe só tipo, bairro, cidade, áreas, cômodos, vagas, andar, ano, características, FGTS e financiamento (nunca rua,
  número, CEP ou proprietário). Resposta tratada em `ai/property-description.ts` (tira cercas de código, corta o título
  na última palavra até 100 e a descrição em 3.000); falha vira 502. **Limite de 20 chamadas por hora por usuário**,
  contador em memória (`AiDescribeRateLimiter`): vale porque a API roda com **1 réplica**; com mais réplicas, mover para
  Redis. Acima do limite, 429.
- **Front:** modal de revenda em 4 abas (`new-property-dialog.tsx` e `resale-form/`): Básico, Endereço, Características,
  Descrição e portais; rodapé igual ao do lead (Cancelar | < | > | Salvar) e ponto vermelho nas abas com pendência
  (erro de formato ou item do checklist). O resultado da IA fica numa prévia e nunca sobrescreve texto sem confirmar.
  Chip "Pronto p/ portais" / "Faltam N itens" nos cards e na lista abre o modal na aba 4. Filtro "Publicados nos portais".

---

## Ver imóvel e compartilhar — regras atuais

- **Módulo:** `property-shares` no backend (tabela `property_shares`), `features/empreendimentos/components/property-viewer.tsx`,
  `features/empreendimentos/share/` e `features/vitrine/` no front. Vale para revenda e empreendimento.
- **Token:** `randomBytes(24).toString('base64url')` (32 caracteres, imprevisível, `@unique`). O link é
  `${FRONTEND_URL}/i/${token}` (com lista, o primeiro endereço). **`FRONTEND_URL` precisa estar definido na API** (também é a origem do CORS); sem ele, o link
  sai com `http://localhost:3000` e a API registra um aviso.
- **Endpoints autenticados (`/property-shares`, qualquer perfil, sempre pela organização):**

  | Endpoint | Regra |
  |---|---|
  | `POST /property-shares` `{ propertyId, leadId?, expiresInDays?: 7\|30\|90 (30), showPrice? (true) }` | Imóvel ativo da organização (senão 404); vendido (`sold` ou status `vendido`) dá 400. Com `leadId`, `LeadsService.assertLeadAccess` (mesma regra do detalhe). Reaproveita o link ativo do trio (imóvel, lead ou geral, quem criou), renovando `expiresAt` e `showPrice` |
  | `GET /property-shares?propertyId=` | Só links com `sentAt` ou `viewCount > 0`. Abaixo de gerente, só os que o usuário criou |
  | `POST /property-shares/:id/revoke` | Grava `revokedAt`. Só quem criou ou gerente+ |
  | `POST /property-shares/:id/mark-sent` `{ channel, linkToLead? }` | Grava `sentAt` (uma vez). `whatsapp` com lead cria Interaction `whatsapp` "Imóvel enviado: [título] ([url])" via `InteractionsService.create` (atualiza `lastContactAt`), sem duplicar se já houver uma deste link nos últimos 2 minutos. `linkToLead` cria o vínculo em `lead_properties` (P2002 ignorado). `link` só grava `sentAt` |

- **Rota pública (`@Public()`, sem login):** `GET /public/shares/:token` → inexistente ou revogado = 404 (mesma resposta),
  expirado = 410, imóvel inativo = 200 `{ status: 'indisponivel', broker, organization, expiresAt }` sem nenhum dado do imóvel.
  Exceção: imóvel **vendido** (o `markAsSold` também desativa) continua com os dados e o selo "Vendido".
  `POST /public/shares/:token/view` → 204; soma `viewCount`, grava `firstViewedAt` uma vez e `lastViewedAt`. **Robôs são
  ignorados** (User-Agent vazio ou com bot, crawler, spider, facebookexternalhit, whatsapp, telegram, slackbot, twitterbot,
  linkedinbot, preview, curl, wget, headless), assim como links expirados ou revogados.
- **Campos públicos (`public-share.ts`, lista explícita + `PUBLIC_PROPERTY_SELECT`):** `status`, `kind`, `title`, `typeLabel`,
  `price`, `priceLabel`, `maxPrice`, `totalUnits`, `constructionStatusLabel`, `location { line, neighborhood, city, state,
  mapUrl }`, `specs { livingArea, lotArea, bedrooms, suites, bathrooms, parking, unitFloor, buildingFloors, yearBuilt }`,
  `conditions { condoFee, iptu { value, period }, acceptsFgts, acceptsFinancing }`, `features [{ value, label }]`,
  `description`, `photos`, `broker { name, creci, phone, avatarUrl }` (quem criou o link; telefone vazio = null),
  `organization { name }`, `expiresAt`. **Nunca:** complement, cep, internalNotes, commissionPct, exclusive, sellerLeadId,
  ownerId, minIncome, maxIncome, organizationId, ids nem dados do lead (o teste compara contra essa lista).
  `showPrice = false` zera `price` e `maxPrice` ("Consulte valores"). Endereço por `portalAddressDisplay`: `full` rua e
  número, `street` só a rua, `neighborhood` só bairro e cidade; o `mapUrl` usa só o que está sendo exibido.
- **Fotos ainda não existem:** `photos` é sempre `[]`. A `PhotoArea` já aceita a lista (carrossel com scroll-snap).
- **Front:**
  - "Ver imóvel" (ícone Eye, clique no card ou menu) abre o `PropertyViewer` (Dialog no desktop, Sheet em tela cheia no
    celular). Bloco "Só você vê" recolhido; lista "Quem já recebeu" com Copiar link e Revogar.
  - `SharePropertyPanel`: cria/reaproveita o link **ao abrir e ao trocar lead ou "Mostrar valor"** (query
    `['property-share-link', ...]`), para o "Abrir no WhatsApp" chamar `window.open` de forma síncrona e não ser bloqueado
    como pop-up. Mensagem por `buildPropertyShareMessage` (pura; saudação pelo horário de America/Sao_Paulo).
  - Página `/i/[token]` (Server Component, `cache: 'no-store'`, `robots: noindex`, `referrer: no-referrer`) com
    `opengraph-image.tsx` e `ViewTracker` (uma visita por sessão via sessionStorage, fetch com keepalive). Os públicos
    (`getPublic`, `recordView`) usam fetch puro com `API_BASE_URL` (`lib/api-base-url.ts`), nunca o `api.ts`.
  - O middleware deixa `/i/` aberto e não redireciona quem está logado. `/i/` está na lista NetworkOnly do PWA.

---

## Código do imóvel — regras atuais

- **Campo:** `Property.code` (`String?`), único por organização (`@@unique([organizationId, code])`; vários nulos não
  conflitam). Vale para revenda e empreendimento. Aparece em todas as respostas de imóvel, na carga pública do link
  (`code`) e na mensagem do WhatsApp (linha `🔖 Cód. X`, omitida sem código).
- **Formato (`normalizePropertyCode`, `properties/property-code.ts`):** trim, maiúsculas e `/^[A-Z0-9][A-Z0-9._\/-]{0,19}$/`
  (até 20 caracteres, começa por letra ou número, sem espaços). Fora disso: 400 "Use letras, números e - _ . / (até 20
  caracteres, sem espaços)". Vazio = sem código. O front (`sanitizePropertyCodeInput`) já converte e bloqueia ao digitar.
- **Numeração automática por organização:** `Organization.propertyCodeSeq` guarda o último número. No `create`, sem código,
  dentro de uma `$transaction`: incremento atômico da sequência, `padStart(5, '0')` (00001; acima de 99999 só deixa de
  preencher) e, se o número já foi digitado à mão por alguém, incrementa de novo (até 50 tentativas). P2002 na criação
  tenta de novo até 3 vezes. Código digitado é normalizado e conferido antes: em uso = 409 `Código "X" já está em uso
  pelo imóvel "[título]"`.
- **Edição:** `code` ausente ou vazio mantém o atual (nunca volta a ficar vazio). Valor novo é normalizado e conferido
  (409, ignorando o próprio imóvel). Trocar o código de um imóvel com `publishToPortals` devolve `warning` ("O código mudou.
  Se for usado como identificador nos portais, o anúncio pode ser tratado como novo."), que vira toast.
- **Rotas e busca:** `GET /properties/next-code` → `{ hint }` (próximo livre, só dica para o placeholder, não reserva).
  O `search` do `findAll` também procura em `code` (contains, sem diferenciar maiúsculas), dentro do `AND`; o texto igual
  a um código da organização traz esse imóvel primeiro (na página 1). A tela de imóveis filtra no front com a mesma regra.
- **Script de preenchimento:** `npm run db:backfill-codes` (simulação: imprime organização, título e código novo, sem
  gravar) e `npm run db:backfill-codes -- --apply` (grava). Por organização, numa transação: imóveis sem código por
  `createdAt` e `id`, a partir de `propertyCodeSeq + 1`, pulando códigos ocupados, e grava o novo `propertyCodeSeq`.
  Idempotente (só toca em quem está sem código). Plano em `planCodeBackfill` (puro, testado). Não roda sozinho.
- **Portais (decisão pendente, etapa do XML):** o código é candidato a identificador do anúncio (`ListingID`) no envio
  para os portais. Por isso a troca de código num imóvel publicado gera o aviso.
- **Front:** campo "Código do imóvel" nos dois cadastros (placeholder "Automático (próximo: 00013)" pela query
  `['properties', 'next-code']` silenciosa; "Sem código" para imóvel antigo); erro 409/400 no próprio campo
  (`codeErrorFrom`). Chip `CodeChip` (fonte mono) nos cards, coluna "Cód." na lista, botão de copiar no viewer,
  `[CÓDIGO] Título` (`propertyLabel`) nos seletores (vincular ao lead, registrar venda, simulador) e "Cód. X" na página `/i/`.

---

## PWA / service worker — regras atuais

- **Geração:** `next-pwa` (Workbox) em `next.config.ts`, desligado em desenvolvimento (`disable`). O build grava
  `public/sw.js` e `public/workbox-*.js` (no `.gitignore`). Registro em `src/components/RegisterServiceWorker.tsx`
  (só em produção) e também pelo `register: true` do next-pwa.
- **Desenvolvimento:** o componente **não registra** e, se achar um service worker antigo (de um `npm run build`/`start`
  na mesma origem localhost), faz `unregister()`, apaga todos os caches e recarrega uma vez (flag `sw-dev-cleanup` no
  sessionStorage). Era a causa do "Hydration failed" intermitente no sidebar: o SW servia o JS velho do `next dev`.
- **Cache em produção:** navegações (`request.mode === 'navigate'`) são sempre `NetworkOnly` (primeira regra); sem a
  rota `start-url` (`cacheStartUrl: false`, `dynamicStartUrl: false`); JS/CSS só da mesma origem, em `/_next/static/`
  e com hash no nome. O precache do build não tem HTML. O `start_url` do manifesto (`/?source=pwa`) não mudou.
- **Atenção:** os `urlPattern` em regex começando com `^\/` (rotas protegidas e `auth-pages`) nunca casam, porque o
  Workbox compara com a URL completa. Elas ficam sem efeito; quem garante que HTML não entra em cache é a regra de navegação.

---

## Integrações — regras atuais

- **Tela:** `/integracoes` (Configurações → Integrações), só gerente ou superior (front e API: `@Roles('gerente')`; corretor
  recebe 403). Cartões em três grupos (Portais imobiliários, Redes sociais e anúncios, Inteligência artificial), ícones do
  lucide-react (nunca logotipos de marcas), selo de status: Desativada (cinza), Aguardando (âmbar), Ativa (verde), Erro
  (vermelho), Em breve (azul). Painéis em Sheet lateral no desktop e tela cheia no celular. A query `['integrations']` é
  invalidada depois de qualquer ação; quando chega lead novo na atividade, também leads, Meu dia e tarefas.
- **Backend:** `src/modules/integrations/` (`IntegrationsModule`). `core/` (`IntegrationsCoreModule`: `SecretsService` e
  `IntegrationEventsService`) fica separado para o `AiModule` usar sem dependência circular. Tabelas `integrations` (uma linha
  por organização e provedor: `google_ads | ai | grupo_olx | chaves_na_mao | meta`) e `integration_events`.
- **Status calculado:** desativada; aguardando (ligada, sem nenhum evento); erro (`lastError` preenchido: um evento `erro` grava,
  um `ok`/`teste` depois limpa); ativa. A IA ligada é sempre ativa (não recebe nada de fora). Eventos de auditoria (ativação,
  chave consultada, chave nova) são gravados com `touch: false` e não mexem no status. Eventos com mais de 45 dias são apagados
  (no máximo 1x por hora por organização). `GET /integrations/:provider/events` devolve só o resumo, sem o payload.
- **Cofre de segredos (`SecretsService`):** AES-256-GCM com `INTEGRATIONS_ENC_KEY` (32 bytes em base64), formato
  `v1:<iv>:<tag>:<texto>` em base64. Os segredos de uma integração ficam num JSON cifrado só (`secretsEnc`). Sem a variável
  (ou com tamanho errado), só a operação que usa o cofre falha, com "INTEGRATIONS_ENC_KEY não configurada"; o resto do sistema
  segue. **Trocar a INTEGRATIONS_ENC_KEY invalida os segredos guardados** (chave do Google e chaves próprias do Gemini).
  Nenhum segredo volta em resposta (só a máscara `••••a1b2`), nem vai para log ou evento (payload sanitizado: sem `google_key`,
  tokens e senhas, cortado em 8 KB).
- **Webhook do Google Ads:** `POST /api/v1/public/integrations/google-ads/:publicToken` (`@Public()`; todas as rotas têm limite de 100 KB
  para JSON, no `useBodyParser` global de `configureApp` em `app.setup.ts`. Nunca registrar `json()` num caminho só). Token desconhecido ou integração desligada: 404 (mesma resposta). `google_key` comparada em
  tempo constante (hash + `timingSafeEqual`); errada: 401 e evento erro. Sem `lead_id` ou `user_column_data`: 400. `is_test`:
  evento teste, 200 e nenhum lead. Sucesso, duplicado ou ignorado: 200 `{}`; erro inesperado: 500 (o Google reenvia).
  Colunas por `column_id`, sem diferenciar maiúsculas: `FULL_NAME` (ou `FIRST_NAME` + `LAST_NAME`), `EMAIL`, `PHONE_NUMBER`;
  as outras (inclusive perguntas personalizadas) viram "Pergunta: resposta" nas observações. `sourceDetail` =
  "Google Ads · campanha X · formulário Y". O `publicToken` (base64url) e a chave (hex, no cofre) nascem só na primeira
  ativação; desativar mantém os dois; "Gerar nova chave" invalida a anterior na hora. `GET .../secret` é a única rota que devolve
  a chave completa e grava "Chave consultada por [usuário]". Sem `API_PUBLIC_URL`, a ativação devolve erro claro.
- **Entrada de leads (`LeadIntakeService.ingest`)**, reaproveitável por portais e Meta: o mesmo `externalLeadId` não cria nada
  (evento ignorado; quando o primeiro envio caiu num lead já existente, o reenvio é reconhecido pelo `payload.externalLeadId`
  do evento). Sem telefone válido e sem e-mail: evento ignorado e 200. Lead novo: primeira etapa do funil (menor `orderIndex`),
  status novo, histórico de etapa e cadência como no cadastro manual, tarefa "Primeiro contato: [nome] ([fonte])" (alta, em
  `firstContactMinutes`, padrão 15, se `createFirstContactTask`, padrão ligado). Distribuição: `assignment.userIds` (usuários
  ativos da organização); recebe quem ganhou menos leads de integração (`externalLeadId` preenchido) nas últimas 24 h, empate
  para quem recebeu há mais tempo; sem lista, o `createdBy` da integração, depois um gestor ativo.
- **Lead de integração não atualiza o `lastContactAt`:** se o telefone já existe, não cria lead: grava uma Interaction do tipo
  `outro` ("Novo contato recebido via [fonte]: ...", direto no Prisma, sem o `InteractionsService`) e a tarefa "Responder novo
  contato de [nome] ([fonte])" para o responsável, alta, em 15 minutos. Quem fez contato foi o cliente, não o corretor.
- **Telefone (função compartilhada, `src/common/utils/phone.ts`):** `normalizePhone` (só dígitos, tira o 55 quando sobram 12 ou
  13, aceita 10 ou 11), `formatPhone` ((DD) 9XXXX-XXXX) e `findLeadByPhone(db, organizationId, digits)` (candidatos por
  `contains` nos 8 últimos dígitos, também com o hífen da máscara no meio, em `phone` e `phone2`; confere em memória pelos
  dígitos completos). O cadastro manual de lead usa a mesma função: acha telefone salvo com ou sem máscara.
- **Busca de leads por telefone** (`GET /leads?search=`): nome e e-mail por `contains` sem diferenciar maiúsculas, mais o
  telefone quando o texto só tem dígitos, parênteses, espaços, traços, ponto e + e soma 4 ou mais dígitos
  (`phoneSearchDigits`; "+55 19 99546-1826" vira "19995461826"). Candidatos por `phoneCandidateWhere` (últimos até 8
  dígitos, puros ou com um separador `-`, espaço ou `) ` em qualquer posição, em `phone` e `phone2`), dentro dos mesmos
  filtros, no máximo 500, conferidos em memória por `phoneContainsDigits`; os ids entram no mesmo OR do nome e e-mail.
  Visibilidade, etapa, origem, responsável, equipe, urgência e a busca vão cada um num item do `AND` (um filtro não
  sobrescreve a visibilidade do corretor ou do coordenador). Seletor de proprietário e painel de compartilhar usam essa
  busca; o seletor de lead da nova tarefa filtra os leads carregados com o espelho `features/leads/lead-search.ts`.
- **Filtros de valor e empreendimento** (`GET /leads`): `minInterestValue`/`maxInterestValue` (números ≥ 0, limites inclusivos;
  com qualquer um, lead sem `interestValue` fica de fora), `propertyId` (UUID, vínculo em `lead_properties`) e
  `hasProperty=true|false` (algum vínculo / nenhum). Cada um é um item do mesmo `AND`. No front (`features/leads/lead-filters.ts`,
  `filters-bar.tsx`, `property-filter-select.tsx`): "De/Até" com a `currencyMask` do cadastro e debounce de 500 ms (apagar vale na
  hora), select buscável de imóveis ativos com "Qualquer um", "Com imóvel vinculado" e "Sem imóvel vinculado" no topo, aviso
  "Leads sem valor de interesse preenchido não aparecem nesta busca." com faixa preenchida. No celular (< `sm`) os filtros ficam
  num Sheet inferior ("Filtros" + selo com `countActiveFilters`; a busca fica fora). O VGV das colunas do Kanban soma os leads
  filtrados (até 100 por consulta).
- **Origens de lead:** lista única `LEAD_SOURCES` no backend (`src/modules/leads/lead-sources.ts`, usada no `@IsIn` do DTO) e
  espelho no front (`src/features/leads/sources.ts`, com ícone e cor), lido por formulário, filtros, cartão, lista, detalhe e
  gráfico de Relatórios. Novas: google_ads, meta_ads, zap_imoveis, vivareal, olx, chaves_na_mao. Origem desconhecida aparece com
  o próprio nome (`leadSourceMeta`), nunca quebra a tela. O detalhe do lead mostra o `sourceDetail` abaixo da origem.
- **IA (provider `ai`):** config `{ enabled, useOwnKey, features: { leadScore, propertyCopy } }` e a chave própria do Gemini no
  cofre. Sem registro: tudo ligado com a chave do sistema. O `AiService` lê a configuração antes de analisar lead ou gerar texto
  de imóvel: recurso desligado = 403 "Recurso de IA desativado pelo gestor". Modelo em `GEMINI_MODEL` (padrão do código:
  gemini-1.5-flash). `POST /integrations/ai/test` faz uma chamada mínima e devolve o erro do provedor resumido, sem a chave.
- **Em breve (sem lógica):** ZAP Imóveis, VivaReal e OLX (`grupo_olx`), Chaves na Mão e Facebook e Instagram (`meta`): o painel só
  mostra a descrição e os requisitos.
- **Decisão para a etapa dos feeds (`portalListingId`):** cada imóvel recebe o id do anúncio nos portais na primeira publicação,
  e ele **nunca muda** depois (trocar o id faz o portal tratar como anúncio novo e perder o histórico). Em caso de colisão,
  acrescenta-se um sufixo. A coluna ainda não existe: entra na migration dos feeds.

---

## Equipe e permissões — regras atuais

- **Quem pode criar e editar quem:** uma função só, `canManageUser(actorRole, targetRole)`, no backend
  (`src/modules/users/user-permissions.ts`) e espelhada no front (`src/features/equipe/permissions.ts`; os testes dos dois
  lados cobrem as mesmas combinações). Vale no `POST /users`, no `PATCH /users/:id` (é preciso poder gerir o cargo atual e,
  se o cargo mudar, também o novo) e no `PATCH /teams/:id/members`. Negado: 403 "Seu cargo não permite criar ou editar
  usuários com cargo X". Editar o próprio nome, telefone ou CRECI não depende de cargo.

  | Quem age | Pode criar e editar |
  |---|---|
  | diretor | todos, inclusive outro diretor |
  | gerente | gerente, coordenador, corretor e administrativo |
  | coordenador | corretor e administrativo (só na própria equipe) |
  | corretor, administrativo | ninguém |

- **Equipe é opcional:** `teamId` é opcional no create e no update, e `null` tira a pessoa da equipe. Equipe de outra
  organização (ou desativada) dá 400. Coordenador só coloca gente na própria equipe (quem ele cria entra nela).
- **Coordenador é opcional:** `coordinatorId` é opcional no `POST /teams` e no `PATCH /teams/:id` (gerente ou superior;
  `UpdateTeamDto` é classe, não `Partial<>`), e `null` remove o coordenador. Para coordenar, a pessoa precisa ser da
  organização e ter cargo coordenador, gerente ou diretor (senão 400 "Só coordenador ou superior pode coordenar uma equipe").
  **Cada pessoa coordena uma equipe só:** se já coordena outra, 409 com o nome dela. Definir o coordenador também muda o
  `teamId` dele para a equipe, na mesma transação; remover o coordenador não mexe no `teamId`. Rebaixar alguém para um cargo
  que não coordena deixa a equipe sem coordenador. Mudar o `teamId` de quem coordena uma equipe dá 409 (troque o
  coordenador antes). Regras compartilhadas em `src/modules/teams/team-rules.ts`.
- **Membros:** `PATCH /teams/:id/members` `{ addUserIds?, removeUserIds? }` (coordenador ou superior), numa transação. Um
  coordenador só mexe na própria equipe e não puxa gente de outra. Remover o coordenador da equipe: 409. Adicionar quem
  coordena outra equipe: 409.
- **Listagem:** `GET /users?teamId=<uuid|none>&role=<cargo>`. Coordenador vê só a própria equipe; com `teamId=none`, ninguém;
  sem equipe, só a si mesmo. Gerente e diretor veem todos. Corretor e administrativo continuam vendo a organização (seletores
  de responsável).
- **Senha temporária:** `password` é opcional no `POST /users`. Sem ela, o backend gera uma (`randomBytes(12)` em base64url,
  16 caracteres) e a devolve uma única vez em `temporaryPassword`. Ela nunca vai para o log. O front mostra a senha num bloco
  destacado, com "Copiar" e o aviso "Anote agora: esta senha não será exibida de novo". Senha informada: mínimo de 8
  caracteres (criar e `PATCH /users/:id/reset-password`).
- **Redefinir senha de outra pessoa:** `PATCH /users/:id/reset-password` `{ password }` (DTO, gerente ou superior, e
  `canManageUser` sobre o cargo da pessoa: gerente não redefine a senha de diretor). Encerra as sessões dessa pessoa.
- **Mudar de equipe não encerra sessões:** definir coordenador e `PATCH /teams/:id/members` usam
  `setTeamKeepingSessions` (`team-rules.ts`), que grava o `teamId` mantendo o `updatedAt` (uma atualização por pessoa,
  transação com timeout de 20 s). Já o `PATCH /users/:id` (cargo, e-mail, equipe pelo gestor) e o desativar mudam o `updatedAt` e derrubam
  as sessões da pessoa, de propósito. Ver "Gestão de usuários" abaixo.
- **Front (`/equipe`):**
  - Nenhum campo depende de existir equipe ou coordenador.
  - "Novo membro": o cargo traz só o que `manageableRoles` permite. A equipe começa em "Sem equipe (definir depois)"; para
    coordenador, é fixa na própria equipe. A senha começa em "Gerar senha automaticamente".
  - "Nova equipe": o coordenador começa em "Definir depois" e a lista vem de `availableCoordinators`. Os membros iniciais
    são quem está sem equipe.
  - Sem nenhuma equipe, aparece o EmptyState "Comece criando sua primeira equipe…".
  - A seção "Sem equipe" é para gerente ou superior, com "Definir equipe" (ou "Criar equipe", se não houver nenhuma).
  - O painel da equipe (`TeamManageSheet`, query `['team', id]`) define, troca ou remove o coordenador e adiciona ou remove
    membros.
  - A hierarquia vai de diretores a gerentes, depois equipes (pelo `coordinatorId`), membros e "Sem equipe".
  - Depois de cada ação, `invalidateTeamStructure` invalida `['users']`, `['teams']`, `['me']` e `['team', id]`. Os
    erros mostram a mensagem do backend (`apiErrorMessage`). No "Novo membro", o erro da API aparece no campo a que se
    refere (`memberErrorField`) e o modal só fecha com 2xx.

---

## Gestão de usuários: editar, desativar, transferir e excluir — regras atuais

- **Desativar x excluir.** *Desativar* (`PATCH /users/:id/deactivate { reason? }`) só marca `active = false` e grava
  `deactivatedAt`, `deactivatedBy` (id, sem FK) e `deactivationReason`: leads, tarefas, imóveis, metas e vendas continuam no
  nome da pessoa, o histórico fica inteiro, o assento é liberado (a contagem de assentos só conta ativos) e a sessão cai na
  hora (o `JwtStrategy` recusa inativo e o `updatedAt` muda). Reversível: `PATCH /users/:id/activate`. *Excluir*
  (`DELETE /users/:id`, **só diretor**) apaga a linha para sempre e só vale para quem não tem nada vinculado.
- **Travas (valem no backend; o front só esconde o botão):**
  - ninguém altera o **próprio cargo** (403 "Você não pode alterar o próprio cargo"), se desativa (403) ou se exclui (403);
  - **último diretor:** não dá para desativar nem excluir o último diretor ativo (409 "A imobiliária precisa de ao menos um
    diretor ativo");
  - **coordenador de equipe:** quem coordena uma equipe ativa não é desativado nem tem a equipe trocada (409 pedindo para trocar o
    coordenador antes); na exclusão também impede;
  - `canManageUser` vale no editar (cargo atual e novo), desativar, reativar, transferir (nos dois lados) e excluir; coordenador
    só age sobre a própria equipe (403);
  - e-mail: só gerente ou superior altera (403), sem duplicar na base, ignorando maiúsculas (409). Mudar e-mail, cargo ou
    equipe pelo `PATCH /users/:id` derruba a sessão da pessoa (muda o `updatedAt`).
- **`PATCH /users/:id` não aceita mais `active`:** desativar e reativar têm rotas próprias (para passar pelas travas).
  Reativar confere o limite do plano (402 `SEAT_LIMIT`) e limpa os campos de desativação.
- **Resumo da carteira:** `GET /users/:id/portfolio` e a resposta do deactivate (`{ user, summary }`) trazem
  `{ leadsAtivos, tarefasPendentes, imoveis, metasAtivas }`. Lead ativo = `active` e fora de ganho e perdido; tarefa pendente
  = `status pendente`; imóveis ativos.
- **Transferir carteira:** `POST /users/:id/transfer { toUserId, what: ('leads'|'tasks'|'properties')[] }` (coordenador ou
  superior). Quem recebe precisa estar ativo e ser de outra pessoa; os dois são checados com `canManageUser`. Numa transação
  move `ownerId` dos leads ativos (o `teamId` do lead acompanha a equipe de quem recebe, que é o que decide a visibilidade do
  coordenador), `assignedTo` das tarefas pendentes e `ownerId` dos imóveis ativos. **Não move metas nem vendas**. Devolve
  `{ leads, tasks, properties }` e grava um registro no histórico. Funciona também a partir de um usuário inativo.
- **Excluir:** impedem leads, tarefas (atribuídas ou criadas por ela), imóveis, metas (e registros diários), vendas,
  interações, links de imóvel compartilhados, registros de atividade diária e equipe que coordena. Havendo qualquer um: 409 com
  `code: 'USER_HAS_LINKS'`, `message` com a contagem e `blockers: [{ kind, label, count }]`. Sem vínculos, grava o registro e
  apaga na mesma transação.
- **Histórico da organização** = `billing_events` (mesma tabela do painel /admin), com `kind` `usuario_desativado`,
  `usuario_reativado`, `carteira_transferida` e `usuario_excluido`; `created_by` = e-mail de quem fez.
- **Listagem:** `GET /users?active=true|false|all` (padrão `true`). `false` e `all` só para coordenador ou superior (403). Os
  inativos trazem `deactivatedAt`, `deactivatedBy`, `deactivatedByName` e `deactivationReason`. Efeito: seletores de
  responsável deixaram de listar inativos.
- **Migration `20261116134112_usuarios_gestao` (só ADD COLUMN):** `users.deactivated_at/by/reason` e
  `organizations.terms_accepted_at/by/terms_version`.
- **Aceite dos termos:** o `POST /organizations/onboarding` exige `acceptedTerms: true` (400 sem ele) e grava
  `termsAcceptedAt`, `termsAcceptedBy` (id do diretor criado) e `termsVersion` (variável `TERMS_VERSION`, padrão `1.0`).
  `GET /billing/me` devolve `termsAcceptedAt`, `termsAcceptedBy` e `termsVersion`. Contas criadas pelo /admin ficam sem aceite.
  No front, o cadastro tem a caixa "Li e aceito os Termos de Uso e a Política de Privacidade" (desmarcada, botão desabilitado
  até marcar). **Os links vêm de `LINKS.terms` e `LINKS.privacy` (`src/lib/landing/links.ts`), hoje `#`: as páginas ainda
  precisam existir.**
- **Front (`/equipe`, `src/features/equipe`):** menu de ações por cartão (`MemberActionsMenu`, regra em `memberActions`, espelho
  do backend) com Editar, Transferir carteira, Resetar senha, Desativar/Reativar e Excluir. Editar a si mesmo leva ao
  `/perfil` (editar por aqui derrubaria a própria sessão). O modal de edição manda só os campos alterados e mostra 403/409 no
  campo certo. Desativar (`DeactivateMemberDialog`): mostra a carteira, motivo opcional e, havendo carteira, "Transferir para"
  com caixas marcadas por padrão; **desativa primeiro e transfere depois** (se o backend recusar, nada foi movido; se a
  transferência falhar, avisa e a pessoa continua transferível pela seção Inativos). Seção "Inativos" recolhida, com quem
  desativou, data, motivo e Reativar (402 de plano cheio abre o aviso global de limite). Excluir pede para digitar `excluir`;
  no 409 lista o que impede e oferece "Desativar em vez de excluir". Depois de cada ação, `invalidateMemberChanges` invalida
  `['users']`, `['teams']`, `['team']`, `['leads']`, `['tasks']`, `['my-day']` e `['billing-me']`. O filtro de status saiu da
  barra de membros (inativos têm a própria seção).

---

## Perfil, senha e sessão — regras atuais

- **E-mail normalizado:** minúsculas e sem espaços nas pontas no cadastro (`POST /users` e criação da organização) e no
  login (`@Transform(trimLowerEmail)` no DTO e `normalizeEmail` no serviço, `src/common/utils/email.ts`). O login e o
  teste de duplicidade buscam com `mode: 'insensitive'`, então contas antigas gravadas com maiúsculas continuam entrando. A
  senha nunca passa por trim.
- **Log do login:** em falha, só `motivo=usuario_nao_encontrado|inativo|senha_incorreta` e o e-mail normalizado. Nunca a
  senha. A resposta é sempre "Credenciais inválidas".
- **Perfil próprio (qualquer cargo):** `GET /auth/profile` devolve id, name, email, phone, creci, avatarUrl, role, teamId,
  teamName, organizationName e createdAt. `PATCH /auth/profile` aceita **só** `name`, `phone` e `creci`
  (`UpdateProfileDto`); role, email, teamId, active ou organizationId no corpo dão 400 (forbidNonWhitelisted global).
  Telefone: vazio limpa; preenchido precisa de 10 ou 11 dígitos e é gravado como `(DD) 9XXXX-XXXX` (`formatPhone`). CRECI
  vazio limpa. A resposta é `{ user, accessToken, refreshToken }`.
- **Troca de senha:** `POST /auth/change-password` `{ currentPassword, newPassword }`. Senha atual errada: 400 "Senha atual
  incorreta". Nova com menos de 8 caracteres ou igual à atual: 400. Limite de 5 tentativas por hora por usuário
  (`PasswordAttempts`, contador **em memória, vale por réplica**), 429 acima disso. Devolve `{ accessToken, refreshToken }`.
- **Carimbo da sessão (`pwd` no JWT):** o token leva `pwd` = `updatedAt` do usuário em ms na emissão
  (`src/modules/auth/session-stamp.ts`). O `JwtStrategy.validate` e o `refresh` recusam (401) se não bater com o
  `updatedAt` atual. Sem migration: usa o campo que já existia.
  - Qualquer alteração no usuário muda o `updatedAt`: trocar a senha, editar o próprio perfil, o gestor mudar cargo, ativo
    ou redefinir a senha. **Editar o próprio perfil também desconecta as outras sessões**, o que é aceitável e seguro; quem
    editou recebe tokens novos na resposta e não cai.
  - O login grava `lastLogin` passando o `updatedAt` atual de volta, senão cada login derrubaria os outros aparelhos.
  - Trocar de equipe pela gestão de equipes não muda o `updatedAt` (`setTeamKeepingSessions`).
  - Tokens emitidos antes desta regra não têm `pwd` e deixaram de valer no deploy: todos entraram de novo uma vez.
- **Front:**
  - `/perfil` (todos os cargos), pelo rodapé do menu lateral (clicar no nome abre "Meu perfil" e "Sair") e pelo sheet
    "Menu" do celular. Está na lista NetworkOnly do PWA (ver a ressalva da seção PWA sobre esses padrões).
  - "Meus dados" (nome, telefone com máscara, CRECI; e-mail e cargo só leitura, "Para alterar, fale com um gestor") e
    "Segurança" (senha atual, nova, confirmar, indicador de força, aviso de desconexão nos outros aparelhos).
  - Sem telefone: aviso "Seu telefone aparece na página dos imóveis que você compartilha…".
  - O perfil manda só os campos que mudaram (salvar sem mudança derrubaria as outras sessões à toa).
  - Depois de salvar, `useApplySession` troca os tokens pela store (`setTokens`, sem limpar o cache), atualiza o nome
    (`patchUser`) e invalida `['me']`, `['users']` e `['profile']`.
  - **Sessão expirada:** o interceptor de 401 tenta o refresh (e grava os tokens novos pela store, com o cookie). Se falhar,
    limpa a store e o cookie, marca `session-expired` no sessionStorage e vai para `/login`, que mostra o toast "Sua sessão
    expirou. Entre novamente". 401 de `/auth/login` e `/auth/refresh` não passa por isso (senha errada não é sessão vencida).

---

## Assinatura, planos e painel /admin — regras atuais

Pagamento self-service pelo Asaas (seção "Assinatura self-service com Asaas" abaixo). O painel /admin continua podendo
registrar pagamento à mão (cobrança combinada por fora).

- **Planos** (fonte única: `src/modules/billing/plans.config.ts` no backend; o front lê de `GET /billing/plans`):

  | Plano | Preço | Usuários incluídos | Usuário extra |
  |---|---|---|---|
  | Corretor (`corretor`) | R$ 89,90 | 1 (fixo, `maxSeats: 1`) | não vende |
  | Equipe (`equipe`) | R$ 247 | 5 | R$ 30 |
  | Imobiliária (`imobiliaria`) | R$ 699 | 20 | R$ 30 |

  **Os planos diferem só na quantidade de usuários: nenhuma funcionalidade é travada por plano.** Só ciclo mensal.
  `priceFor(plano, seats)` = base + extra × assentos acima do incluído (preço de tabela); lança 400 (`PlanSeatsError`) para
  Corretor com mais de 1 usuário (`assertPlanSeats` vale também no painel /admin). O `monthlyPrice` da organização é o
  valor combinado e pode ser outro. Planos antigos (`free`, `starter`, `pro`) não estão no catálogo: o nome aparece como
  está e valem 20 assentos no backfill. `TRIAL_DAYS = 14`, `GRACE_DAYS = 5`.
- **Banco** (migration `20261111090000_assinaturas`, só aditiva): em `organizations`, `seats` (padrão 1),
  `subscription_status` (padrão `ativa`), `trial_ends_at`, `current_period_end`, `billing_name`, `billing_document` (só
  dígitos), `billing_email`, `billing_phone`, `monthly_price` e `notes` (internas). Tabela `billing_events` (histórico; `created_by`
  guarda o e-mail de quem fez ou "sistema", sem FK).
- **Situações:** `teste`, `ativa`, `atrasada`, `bloqueada`, `cancelada`. Transições da tarefa diária
  (`recalculateSubscriptionStatuses`; regras puras em `subscription-state.ts`):
  - teste com `trialEndsAt` vencido → atrasada;
  - ativa com `currentPeriodEnd` vencido → atrasada;
  - atrasada há mais de `GRACE_DAYS` (contando de `currentPeriodEnd` ou, sem ele, de `trialEndsAt`) → bloqueada. Sem
    nenhuma das datas (marcada à mão), não bloqueia sozinha.
  - Cada mudança grava um BillingEvent. **O projeto não tem `@nestjs/schedule`**, então não há agendamento: a tarefa roda pelo
    `POST /admin/recalculate` (botão "Recalcular" no painel). Para rodar todo dia às 6h, agendar uma chamada externa (cron do
    Railway, por exemplo) ou instalar o `@nestjs/schedule` numa etapa futura.
- **Somente leitura:** `SubscriptionGuard` global, depois do JWT e dos cargos. Bloqueada ou cancelada: GET passa; POST, PATCH,
  PUT e DELETE dão **402** `{ code: 'SUBSCRIPTION_BLOCKED', message: 'Assinatura bloqueada. Fale com o suporte para reativar.' }`.
  Teste vencido e atrasada gravam normalmente (só aviso). Leitura nunca é bloqueada.
  - Sempre liberado (`@AllowWhenBlocked()` ou `@Public()`): `/auth`, `/health`, `/billing`, `/admin`, rotas públicas e os POSTs
    que só leem (`/simulations/calculate`, renderizar mensagem, `/properties/portal-readiness`). Um POST novo que só lê
    precisa do decorator.
  - A situação fica em cache de 60 s por organização (`SubscriptionCache`, em memória, por réplica); o painel limpa o cache ao
    alterar.
- **Limite de usuários:** `assertSeatAvailable` no `POST /users` e no `PATCH /users/:id/activate`. Ativos ≥
  `seats`: 402 `{ code: 'SEAT_LIMIT', message: 'Limite de X usuários do plano Y atingido. Fale com o suporte para ampliar.' }`.
  Inativos não contam.
- **`GET /billing/me`** (qualquer logado): plano, nome do plano, seats, seatsUsed, situação, datas, daysLeft, valor, `warning`
  (texto pronto), `warningLevel` (`aviso` ou `bloqueio`), `isSuperAdmin` e `billing` (dados de cobrança, só para diretor).
  **`PATCH /billing/me`** (diretor) altera só billingName, billingDocument (CPF ou CNPJ validado pelo dígito verificador),
  billingEmail e billingPhone.
- **Organização:** `PATCH /organizations/me` agora só aceita `name` (antes aceitava qualquer campo sem validar). O
  `POST /organizations` (qualquer diretor criava organização) foi removido. `GET /organizations/me` não devolve as anotações
  nem os dados de cobrança.
- **Superadministrador:** variável `SUPER_ADMIN_EMAILS` (vírgula, minúsculas), sem cargo no banco. O `SuperAdminGuard` compara
  o e-mail do usuário autenticado. Rotas `/admin`:
  - `GET /admin/summary`: contagem por situação, receita mensal das ativas e quantas estão em teste;
  - `GET /admin/organizations?search=&status=`: com usuários ativos, leads e último acesso (max(lastLogin));
  - `GET /admin/organizations/:id`: usuários sem senha e os últimos 50 eventos;
  - `POST /admin/organizations`: imobiliária e diretor numa transação; semeia o funil; a senha gerada volta uma única vez em
    `temporaryPassword`. Sem situação, vira teste de 14 dias; sem valor, usa o preço de tabela;
  - `PATCH /admin/organizations/:id`: plano, seats, situação, valor, datas, cobrança e notas. Seats abaixo dos ativos dá 400;
  - `POST .../block` e `.../unblock` `{ reason }` (desbloquear volta para ativa);
  - `POST .../register-payment` `{ amount, paidAt, method, note }`: vencimento = um mês a partir do maior entre o vencimento
    atual e hoje; situação ativa;
  - `POST /admin/recalculate`.
  - Toda alteração grava um BillingEvent com o e-mail de quem fez.
- **Cadastro público:** `POST /organizations/onboarding` só com `PUBLIC_SIGNUP_ENABLED=true` (senão 403 "Cadastro disponível
  apenas por contato com o suporte", checado num guard antes da validação do corpo). Ligado: plano Corretor, 1 assento,
  teste de 14 dias; 5 cadastros por hora por IP (em memória, por réplica; IP = último item do X-Forwarded-For). Exige
  `document` (CPF ou CNPJ, dígito verificador) e `phone`; documento já usado por outra organização dá 409 "Já existe uma
  conta com este documento". Grava os dados de cobrança (nome da imobiliária, documento, e-mail e telefone do diretor).
  Nada é criado no Asaas no cadastro.
- **Retrocompatibilidade:** `npm run db:backfill-subscriptions` (`prisma/backfill-subscriptions.ts`), simulação por padrão e
  `--apply` para gravar. Para cada organização: ativa, seats conforme o plano (20 se fora do catálogo) e vencimento em 30
  dias, com um BillingEvent. Imprime a tabela antes. Rodar depois da migration.
- **Front:**
  - `SubscriptionBanner` no layout do painel, fora da área que rola: lê `['billing-me']` (5 min) e mostra o `warning` em âmbar
    (teste, atrasada) ou vermelho (bloqueada).
  - **402:** o interceptor do `api.ts` não desloga. Abre o `PaymentRequiredDialog` (store `paywall.store.ts`) com a mensagem
    do servidor, título próprio para `SEAT_LIMIT` e o botão "Falar com o suporte" (`NEXT_PUBLIC_SUPPORT_PHONE`), e invalida
    `['billing-me']`. O erro continua indo para quem chamou.
  - `/assinatura` (Configurações, só diretor) e `/admin` (Configurações, só quando o `/billing/me` diz `isSuperAdmin`; antes da
    hidratação o item não aparece). As duas estão na lista NetworkOnly do PWA.
  - Painel: cartões de resumo, busca e filtro, cartões no celular e tabela no desktop (atrasadas e bloqueadas destacadas),
    "Nova imobiliária" com senha temporária (`TemporaryPasswordBox`), painel lateral com edição (só os campos alterados),
    pagamento, bloquear e desbloquear com motivo, usuários e histórico. Depois de cada ação, `invalidateAdmin` invalida
    `['admin-organizations']`, `['admin-summary']`, `['admin-organization']`, `['billing-me']` e `['users']`.

## Assinatura self-service com Asaas — regras atuais

Contratos conferidos na documentação oficial (docs.asaas.com). Cliente em `src/modules/billing/asaas/`.

- **Endpoints usados:** `POST /v3/customers`, `PUT /v3/customers/{id}`, `POST /v3/subscriptions`,
  `GET /v3/subscriptions/{id}`, `PUT /v3/subscriptions/{id}`, `DELETE /v3/subscriptions/{id}` e
  `GET /v3/subscriptions/{id}/payments`. Base `https://api.asaas.com/v3` (`ASAAS_ENV=production`) ou
  `https://api-sandbox.asaas.com/v3` (padrão). Chave no cabeçalho `access_token`.
- **Cliente HTTP** (`asaas.client.ts`): timeout de 15 s; 2 novas tentativas (0,5 s e 1,5 s) só em erro de rede ou 5xx, nunca
  em 4xx. 4xx vira 400 "Asaas: <descrição deles>"; 401 do Asaas vira 503 (chave errada, logada sem a chave). A chave nunca
  vai para log nem para mensagem de erro (há teste).
- **Cartão nunca passa pelo nosso servidor:** a assinatura é criada no Asaas e o cliente paga na fatura da primeira cobrança
  (`invoiceUrl`, página do Asaas), com `callback.successUrl = APP_PUBLIC_URL/assinatura/retorno`. Não usamos o Checkout do
  Asaas (exige imagem em base64 e não aceita um cliente já cadastrado). **Conferir no sandbox** que o cartão pago pela
  fatura fica salvo para as renovações seguintes.
- **Fluxo:**
  - `POST /billing/subscribe` (diretor) `{ planId, seats?, billingType: CREDIT_CARD | PIX | BOLETO }`: confere a regra do
    plano e se os usuários cobrem os ativos; 409 "Já existe uma assinatura ativa"; `ensureAsaasCustomer` cria ou atualiza o
    cliente (400 dizendo o que falta dos dados de cobrança; celular em `mobilePhone`, fixo em `phone`); cria a assinatura
    (valor de `priceFor`, `cycle: MONTHLY`, `nextDueDate` = hoje ou o fim do teste ou do período já pago, o que for maior;
    descrição "Smart CRM — plano X (N usuários)"; `externalReference` = id da organização) e devolve
    `{ redirectUrl, subscriptionId }`. Grava plano, usuários, valor e ids, mas **não muda a situação**.
  - `PATCH /billing/subscription` (diretor) `{ planId?, seats? }`: `PUT` com `value`, `description` e
    `updatePendingPayments: true`. Vale a partir da próxima cobrança, sem proporcional. **Atenção:** o schema da referência
    do PUT não lista `value`, mas a página fala em alterar o valor; conferir no sandbox. Usuários abaixo dos ativos: 400.
  - `POST /billing/subscription/cancel` (diretor) `{ reason }`: `DELETE` no Asaas, grava `canceledAt` e `cancelReason`. Segue
    ativa (ou em teste) até o fim do período; a tarefa diária passa para **cancelada** (sem passar por atrasada).
  - `GET /billing/payments`: últimas 24 cobranças. `GET /billing/me` passou a devolver `billingType`, `hasSubscription`,
    `canceledAt`, `cancelReason` e `openPayment` (cobrança em aberto com fatura).
- **Só o webhook libera acesso.** Voltar do pagamento não muda nada: `/assinatura/retorno` consulta a cada 5 s por até
  2 minutos e só mostra "confirmado" com situação ativa e uma cobrança paga.
- **Webhook** `POST /public/webhooks/asaas` (`@Public`): token do cabeçalho `asaas-access-token` contra `ASAAS_WEBHOOK_TOKEN`,
  comparado em tempo constante (a documentação não prevê assinatura da requisição). Inválido: 401 sem detalhes.
  - **Idempotência:** tabela `webhook_deliveries`, única por `(provider, eventId)`. Evento já gravado como ok ou ignorado:
    200 sem reprocessar. Gravado como erro: processa de novo (o Asaas repete depois de um 500). A entrega é gravada na
    mesma transação do processamento; duas entregas simultâneas esbarram na chave única.
  - Organização por `externalReference` e, sem ela, pela assinatura (`asaasSubscriptionId`) ou pelo cliente
    (`asaasCustomerId`). Não achou: grava ignorado e responde 200.
  - **Eventos tratados:** `PAYMENT_CONFIRMED` e `PAYMENT_RECEIVED` (ativa; `currentPeriodEnd` = vencimento da cobrança + 1 mês,
    nunca para trás; um BillingEvent de pagamento por cobrança); `PAYMENT_OVERDUE`, `PAYMENT_REFUNDED` e
    `PAYMENT_CHARGEBACK_REQUESTED` (ativa ou teste vira atrasada; a tarefa diária bloqueia depois de `GRACE_DAYS`);
    `PAYMENT_CREATED`, `PAYMENT_UPDATED`, `PAYMENT_DELETED` e `PAYMENT_RESTORED` (só o espelho da cobrança);
    `SUBSCRIPTION_CREATED` e `SUBSCRIPTION_UPDATED` (id e forma de cobrança); `SUBSCRIPTION_INACTIVATED` e
    `SUBSCRIPTION_DELETED` (registra o cancelamento se não foi pelo sistema). O resto fica como ignorado.
  - Erro inesperado: grava erro e responde 500. Payload gravado sem dados de cartão nem tokens (`safePayload`).
- **Tabelas:** `payments` (espelho das cobranças, único por `asaasPaymentId`; `DELETED` é marcador local) e
  `webhook_deliveries`. Em `organizations`: `asaas_customer_id`, `asaas_subscription_id`, `billing_type`, `canceled_at`,
  `cancel_reason` (migration `20261112090000_asaas`, só aditiva).
- **Painel /admin:** o detalhe mostra ids do Asaas, forma de cobrança e as últimas 12 cobranças, com "Sincronizar com Asaas"
  (`POST /admin/organizations/:id/sync-asaas`: relê assinatura e cobranças, corrige vencimento e situação). `/admin/webhooks`
  (`GET /admin/webhooks`) lista as últimas 100 entregas.
- **Front:** `/assinatura` tem três estados: sem assinatura (teste ou cancelada: planos, usuários só em Equipe e
  Imobiliária, valor na hora, cartão ou PIX/boleto, formulário de cobrança se faltar dado, "Assinar"); com assinatura (plano,
  valor, próxima cobrança, forma, mudar plano, alterar usuários, cancelar com motivo, "Alterações valem a partir da próxima
  cobrança"); atrasada (aviso com a fatura em aberto). O seletor explica quantos usuários desativar se o plano não comporta.
  A faixa mostra "Teste termina em N dias — Assinar agora". Depois de cada ação, `invalidateBilling` invalida
  `['billing-me']`, `['billing-payments']` e `['admin-organizations']`. A página pública de planos mostra os mesmos
  recursos nos três cartões e "Começar teste" em todos.

---

## Deploy do backend (Railway) — regras atuais

- **Produção roda sempre o JavaScript compilado: `node dist/main.js` (script `start`). Nunca `nest start`** em produção:
  ele compila o TypeScript a cada subida e estourava a memória do container (loop de "Killed").
- `build` = `nest build`; `postinstall` = `prisma generate`; desenvolvimento usa `start:dev` (`nest start --watch`).
- `tsconfig.build.json` compila só `src/` (exclui `prisma`, `test`, `dist` e specs), para o arquivo principal sair em
  `dist/main.js` e não em `dist/src/main.js`. Os scripts `prisma/*.ts` (seed, reset, etc.) rodam com `ts-node`.
- `@nestjs/cli`, `prisma` e `typescript` ficam em devDependencies: o build precisa instalar tudo, compilar e só depois
  podar as dependências de desenvolvimento (se um Dockerfile for criado, o `CMD` é `node dist/main.js`).
- `GET /api/v1/health` é público (`@Public()`), não consulta o banco e devolve `{ status: 'ok' }` (healthcheck).
- **CORS** (`configureApp` em `src/app.setup.ts`, regras em `src/common/utils/cors.ts`): `FRONTEND_URL` aceita uma lista
  separada por vírgula. Cada item e a origem recebida são normalizados (trim, sem aspas, sem barra no final, minúsculas) e
  comparados por igualdade. `http://localhost:3000` é sempre permitido. Curingas (`*.vercel.app`) e itens vazios são
  descartados, nunca liberados. Origem recusada: `callback(null, false)` (resposta sem os cabeçalhos de CORS, nunca 500) e
  aviso no log "Origem recusada: X. Permitidas: …". Sem `Origin` (apps, webhooks, Postman) passa. O link de
  compartilhamento de imóvel usa o **primeiro** endereço da lista (`primaryFrontendUrl`).
- Depois do `listen`, o `main.ts` loga o RSS em MB ("Memória em repouso"), para acompanhar o consumo no log do Railway.

---

## Status do Projeto

- [x] Decisões de arquitetura
- [x] Modelagem do banco de dados (schema.sql)
- [x] Design system definido
- [ ] Setup NestJS + Prisma
- [x] Setup Next.js — App Router, Tailwind v4, base-ui, RHF+Zod, react-imask (ver seção acima)
- [ ] Auth (login + JWT + roles) — tela de login existe, mockada (sem JWT real)
- [ ] Módulo de Organizations (onboarding)
- [x] Módulo de Users + Teams — ver "Equipe e permissões — regras atuais"
- [ ] Módulo de Leads (CRUD + filtros) — backend pendente; **UI completa e mockada**: kanban, lista, filtros,
      cadastro em 4 abas com preponentes, urgência e tags, página de detalhe (`leads/[id]`) com timeline,
      tarefas e imóveis vinculados
- [ ] Kanban com funnel_stages — backend pendente; **UI mockada** com colunas fixas (não usa `funnel_stages` customizadas ainda)
- [ ] Módulo de Interactions (follow-up)
- [ ] Módulo de Tasks (encadeadas) — backend pendente; **UI completa e mockada** em `/tarefas`: lista agrupada
      por data, calendário mensal, modal de conclusão reutilizável (`CompleteTaskModal`, também usado no
      detalhe do lead), encadeamento via `parentTaskId`
- [ ] Módulo de Properties — backend pendente; **UI completa e mockada**: empreendimentos (lista) + revenda
      (grade/lista), cadastro de ambos os tipos
- [ ] Módulo de Goals + goal_daily_entries — backend pendente; **UI mockada** em `/metas`
- [ ] Módulo de Sales — backend pendente; **UI mockada** em `/relatorios` (gráficos recharts) e no histórico
      de vendas; `Sale.status` ainda não tem tela própria de gestão de status
- [ ] Dashboard — backend pendente; **UI mockada** completa (alertas, funil, tarefas, ranking, vendas por empreendimento)
- [ ] Integração Gemini (score IA)
- [ ] Módulo de Reports — backend pendente; **UI completa e mockada** em `/relatorios`: cards de resumo,
      evolução de VGV, vendas por empreendimento/equipe, origem de leads, ranking de corretores, faixa de
      renda, histórico de vendas paginado
- [ ] Notificações (BullMQ + OneSignal)
- [ ] App Mobile (React Native + Expo)

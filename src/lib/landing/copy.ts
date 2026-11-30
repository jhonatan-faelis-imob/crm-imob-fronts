// Toda a copy da landing page. Os textos dos mockups ficam nos próprios componentes
// e os preços/usuários dos planos em plans.ts.

export type Testimonial = {
  ativo: boolean
  texto: string
  nome: string
  cidade: string
  imobiliaria: string
  /** Caminho em public/ (ex.: '/depoimentos/nome.jpg') */
  foto?: string
}

export const SEO = {
  title: 'Smart CRM — CRM imobiliário que não deixa você perder cliente por falta de follow-up',
  description:
    'Organize seus leads, com os retornos de cada etapa marcados automaticamente, e saiba toda manhã quem você não pode deixar esperando. CRM para corretores de lançamento e revenda. 14 dias grátis, sem cartão.',
}

export const NAV = { login: 'Entrar', cta: 'Testar grátis' }

export const HERO = {
  badge: 'CRM imobiliário para lançamento e revenda',
  title: 'Você não precisa de mais leads.',
  titleHighlight: 'Precisa parar de perder os que já tem.',
  subtitle:
    'O Smart CRM organiza todos os seus leads, cria os retornos de cada etapa automaticamente e te mostra, toda manhã, quem não pode esperar mais um dia.',
  primaryCta: 'Testar 14 dias grátis, sem cartão',
  secondaryCta: 'Ver o CRM funcionando',
  microcopy: 'Funciona no navegador e no celular · Seus dados ficam só na sua imobiliária',
  authority: 'Criado por um corretor de imóveis, para corretores',
}

export const PAIN = {
  eyebrow: 'A conta que ninguém faz',
  title: 'Quantas comissões você perdeu este ano por esquecer de retornar?',
  text: 'O cliente visitou, gostou e disse: “Vou ver com a minha esposa.” Você ia ligar na quinta. Chegou outro lead, outra visita, e a quinta passou. Três semanas depois, ele comprou. Com outro corretor. No mesmo empreendimento.',
  mathLabel: 'Faça a conta com a gente',
  factors: [
    { value: '1 cliente', caption: 'esquecido por mês' },
    { value: 'R$ 250 mil', caption: 'valor da venda' },
    { value: '3%', caption: 'de comissão' },
  ],
  resultMonth: 'R$ 7.500 por mês',
  resultYear: 'R$ 90 mil por ano.',
  closing: 'Não perdidos por preço.',
  closingStrong: 'Perdidos por esquecimento.',
  listTitle: 'Se você faz alguma dessas, está deixando venda na mesa:',
  mistakes: [
    'Conversa fixada no WhatsApp para “lembrar depois”',
    '“Marcar como não lida” como sistema de follow-up',
    'Print de conversa e áudio mandado para você mesmo',
    'Agenda de papel que ninguém abre',
  ],
  statement: 'Não é falta de técnica. É falta de sistema. A memória de ninguém aguenta 80 clientes ao mesmo tempo.',
  cta: 'Calcular quanto eu estou perdendo',
}

export const FUNNEL = {
  eyebrow: 'Sua carteira inteira',
  title: 'Todos os seus clientes numa tela só. E quanto dinheiro está parado em cada etapa.',
  text: 'Em 5 segundos você vê quanto VGV está em visita, quanto está em proposta e quem precisa de um empurrão hoje. Chega de rolar o WhatsApp por 3 minutos para achar o histórico de um cliente.',
}

export const LEAKS = {
  eyebrow: 'O que é o Smart CRM',
  title: 'Os 4 lugares por onde a sua comissão escapa. E como o Smart CRM fecha cada um.',
  leakHeader: 'Onde o dinheiro escapa',
  fixHeader: 'Como o Smart CRM fecha',
  rows: [
    {
      leak: 'O lead que some no meio da conversa',
      fix: 'Todo lead entra no funil com etapa, origem e valor. Nenhum fica perdido no WhatsApp.',
    },
    {
      leak: 'O retorno esquecido',
      fix: 'Você monta a régua uma vez. Cada etapa do funil cria as tarefas de retorno sozinha, e ao concluir uma tarefa a próxima sai junto, em um clique.',
    },
    {
      leak: 'A semana cheia sem nenhuma venda',
      fix: 'Metas quebradas em números do dia: quantos leads, visitas e propostas você precisa hoje.',
    },
    {
      leak: 'O tempo gasto com quem não vai comprar',
      fix: 'O sistema monta a sua lista do dia: tarefa atrasada, cliente sem contato e lead urgente aparecem primeiro.',
    },
  ],
}

export const AI = {
  eyebrow: 'Prioridade com IA',
  title: 'Pare de atender quem chama mais alto. Comece o dia por quem não pode esperar.',
  text: 'Hoje o seu dia é decidido pelo WhatsApp: quem manda mais mensagem é atendido primeiro. O Smart CRM inverte isso. Toda manhã, a tela Meu dia junta tarefa atrasada, cliente sem retorno e urgência declarada, e te entrega a ordem de quem chamar. E quando você quer entender um cliente a fundo, a IA lê o histórico dele e devolve uma nota de 0 a 100, com os motivos e o próximo passo.',
  items: [
    { title: 'Prioridade do dia:', text: 'o sistema monta a sua fila, do mais urgente ao que pode esperar.' },
    { title: 'Análise com IA:', text: 'um clique, e a IA lê o histórico do cliente e sugere o próximo passo.' },
    { title: 'Histórico completo:', text: 'toda ligação, visita e mensagem numa linha do tempo.' },
  ],
  cardStrong: 'A IA não conversa com o seu cliente. Ela te diz com quem conversar.',
  cardMuted: 'Quem vende continua sendo você.',
}

export const FOLLOW_UP = {
  eyebrow: 'Follow-up',
  title: 'A maioria das vendas não se perde no “não”. Se perde no silêncio.',
  text: '“Qualquer coisa, me chama.” O cliente nunca chama. No Smart CRM você monta a régua uma vez: o lead entra numa etapa e os retornos já nascem marcados na agenda. Na lista ou no calendário, você vê quem precisa chamar hoje e abre o WhatsApp do cliente com um toque.',
  items: [
    { title: 'Régua por etapa:', text: 'o lead entra na etapa e as tarefas de retorno já nascem.' },
    { title: 'Agenda do dia pronta:', text: 'você acorda sabendo quem chamar.' },
    { title: 'WhatsApp a um toque:', text: 'sem caçar o contato.' },
  ],
  closing: 'Se não está anotado, não existe.',
  closingMuted: 'Aqui, está sempre anotado.',
}

export const GOALS = {
  eyebrow: 'Metas',
  title: 'A sua meta não é “vender R$ 1 milhão”. É saber o que fazer hoje para chegar lá.',
  text: 'Defina a meta da imobiliária, da equipe e de cada corretor. O Smart CRM volta o funil e quebra tudo em números do dia: quantos leads, quantas visitas, quantas propostas.',
  managerLabel: 'Para o gestor',
  managerText:
    'Você para de descobrir no dia 30 que o mês não fechou. O ranking mostra, em tempo real, quem está puxando o resultado e quem precisa de ajuda.',
}

export const FEATURES = {
  eyebrow: 'Tudo conectado',
  title: 'Tudo o que hoje está espalhado em 5 apps, num lugar só.',
  items: [
    { title: 'Funil em Kanban e lista', text: 'Veja a carteira inteira de relance.' },
    { title: 'Tarefas e calendário', text: 'Visitas, retornos e prazos na mesma tela.' },
    { title: 'Catálogo de imóveis', text: 'Lançamento e revenda. Mande o imóvel certo sem caçar foto na galeria.' },
    { title: 'Histórico de vendas', text: 'Saiba de onde vêm as suas vendas e invista no que dá retorno.' },
    { title: 'Metas em 3 níveis', text: 'Imobiliária, equipe e corretor, cada um com o seu número.' },
    { title: 'Relatórios', text: 'Decisão com dado, não com achismo.' },
    { title: '5 níveis de acesso', text: 'O corretor vê a carteira dele, o gestor vê tudo.' },
    { title: 'App no celular', text: 'Atualize o cliente no estacionamento, saindo da visita.' },
  ],
}

export const AUDIENCE = {
  eyebrow: 'Para quem é',
  title: 'Do corretor autônomo à imobiliária com várias equipes.',
  items: [
    {
      label: 'CORRETOR AUTÔNOMO',
      title: 'Sua memória de vendas',
      text: 'Você é o vendedor, a secretária e o pós-venda. O Smart CRM vira a sua memória, para você parar de perder cliente por falta de tempo.',
    },
    {
      label: 'EQUIPES DE LANÇAMENTO',
      title: 'Lead não esfria no plantão',
      text: 'No lançamento, o lead chega em volume e esfria em horas. O coordenador vê o funil do time em tempo real: quem atendeu e quem deixou o lead parado.',
    },
    {
      label: 'IMOBILIÁRIAS DE REVENDA',
      title: 'A carteira é da empresa',
      text: 'Na revenda, o cliente leva meses para decidir. Nenhum retorno se perde no caminho. E se um corretor sai, o histórico dos clientes fica na imobiliária, não no celular dele.',
    },
  ],
}

export const FOUNDER = {
  eyebrow: 'Quem está por trás',
  title: 'Feito por quem vende imóvel todo dia.',
  quote:
    '“Eu criei o Smart CRM porque via cliente bom se perder do mesmo jeito: no meio do WhatsApp, entre uma visita e outra. Ele foi feito para a rotina de quem está no plantão, não para empresa genérica.”',
  initials: 'JF',
  name: 'Jhonatan Faelis',
  role: 'Corretor de imóveis (CRECI 49877-J) e fundador do Smart CRM',
  /** Coloque a foto em public/ e informe o caminho (ex.: '/fundador.jpg') */
  photo: null as string | null,
}

/** Só aparecem os depoimentos com ativo: true (até 2). Use apenas depoimentos reais. */
export const TESTIMONIALS: Testimonial[] = [
  { ativo: false, texto: '', nome: '', cidade: '', imobiliaria: '' },
  { ativo: false, texto: '', nome: '', cidade: '', imobiliaria: '' },
]

export const PRICING = {
  eyebrow: 'Planos e preços',
  title: 'Uma única venda recuperada paga anos de Smart CRM.',
  anchor: 'Uma comissão de R$ 7.500 paga quase 7 anos do plano Corretor. Quanto você deixou escapar só este mês?',
  badges: ['14 dias grátis', 'Sem cartão para testar', 'Todos os recursos em todos os planos'],
  featuredBadge: 'Mais escolhido',
  taglines: {
    corretor: 'Menos de R$ 3 por dia para nunca mais esquecer um retorno.',
    equipe: 'Cerca de R$ 50 por corretor. O gestor vê a carteira de todos.',
    imobiliaria: 'Implantação acompanhada. A carteira fica na empresa, mesmo quando o corretor sai.',
  },
  cta: 'Começar meus 14 dias grátis',
  helpText: 'Dúvidas sobre o plano certo?',
  helpLink: 'Fale com a gente',
}

export const CALCULATOR = {
  eyebrow: 'Calculadora de perda',
  title: 'Quanto o esquecimento está te custando?',
  fields: {
    leads: { label: 'Leads por mês', suffix: '', hint: 'Quantos contatos novos chegam' },
    noFollowUp: { label: 'Ficam sem retorno', suffix: '%', hint: 'Leads que você não chama de novo' },
    wouldClose: { label: 'Fechariam com retorno', suffix: '%', hint: 'Desses, quantos comprariam' },
    ticket: { label: 'Ticket médio', suffix: 'R$', hint: 'Valor médio do imóvel' },
    commission: { label: 'Sua comissão', suffix: '%', hint: 'Percentual que você recebe' },
  },
  resultLabel: 'Você pode estar perdendo',
  perMonth: 'por mês',
  perYear: 'por ano',
  paysPrefix: 'Isso paga',
  paysSuffix: 'anos do plano Corretor.',
  cta: 'Começar meus 14 dias grátis',
  note: 'Estimativa a partir dos números que você informou.',
}

export const FAQ_SECTION = {
  eyebrow: 'Perguntas frequentes',
  title: 'Ficou alguma dúvida?',
  items: [
    {
      question: 'Não tenho tempo para ficar alimentando CRM.',
      answer:
        'Registrar uma conversa leva menos tempo que rolar o WhatsApp atrás de um print. E os retornos de cada etapa já nascem marcados sozinhos.',
    },
    {
      question: 'Já tentei CRM e abandonei. Por que este seria diferente?',
      answer:
        'Porque foi feito para corretor, não para empresa genérica: abre no celular, e o seu dia começa pronto, com quem você precisa chamar hoje.',
    },
    {
      question: 'Meus clientes estão todos no WhatsApp. Funciona?',
      answer:
        'Sim. Cada tarefa abre a conversa do cliente no WhatsApp com um toque, e o que você registra fica no histórico do lead.',
    },
    {
      question: 'Preciso de cartão para testar?',
      answer: 'Não. São 14 dias grátis, sem cartão. Você só decide se continua depois de ver funcionando.',
    },
    {
      question: 'Funciona para lançamento e para revenda?',
      answer:
        'Sim. Você cadastra empreendimentos e imóveis de revenda, cada um com seus status, e acompanha os dois no mesmo funil.',
    },
    {
      question: 'Cada corretor vê só os próprios leads?',
      answer:
        'Sim. São cinco níveis de acesso: diretor, gerente, coordenador, corretor e administrativo. O corretor vê a carteira dele, o coordenador vê a equipe e a diretoria vê tudo.',
    },
    {
      question: 'Se um corretor sair, eu perco os clientes dele?',
      answer:
        'Não. A carteira fica na imobiliária. O histórico de cada cliente continua no sistema, pronto para outro corretor assumir.',
    },
    {
      question: 'Funciona no celular?',
      answer:
        'Sim. Roda no navegador e pode ser instalado na tela inicial do celular, com atalho para criar leads e tarefas.',
    },
    {
      question: 'Quanto custa?',
      answer:
        'De R$ 89,90 a R$ 699 por mês. Nos planos Equipe e Imobiliária, cada usuário além dos inclusos custa R$ 30. Todos os recursos estão em todos os planos.',
    },
  ],
}

export const FINAL_CTA = {
  title: 'Enquanto você lia esta página,',
  titleHighlight: 'algum cliente seu ficou esperando um retorno.',
  text: 'Comece hoje. Em 14 dias você sabe exatamente quanto estava deixando na mesa.',
  cta: 'Começar meu teste grátis',
  microcopy: '14 dias grátis · Sem cartão · Funciona no celular',
}

export const MOBILE_BAR = { text: '14 dias grátis, sem cartão', cta: 'Testar grátis' }

export const FOOTER = {
  tagline: 'CRM imobiliário com IA para corretores que trabalham com lançamento e revenda.',
  copyright: '© 2026 Smart CRM',
}

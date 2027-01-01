import type { SiteContent } from '../types';

/**
 * The optional locale. A key missing here is a type error rather than a blank
 * space, so "optional" means the translation may lag behind in the database —
 * not that static copy may be incomplete.
 */
export const ptBR: SiteContent = {
  nav: {
    mark: 'Davi Naves',
    skipToContent: 'Ir para o conteúdo',
  },
  languageSwitcher: {
    label: 'Idioma',
    localeLabels: { 'en-US': 'EN', 'pt-BR': 'PT' },
    localeNames: { 'en-US': 'Inglês (EN)', 'pt-BR': 'Português (PT)' },
  },
  hero: {
    availability: {
      open: 'Disponível para novos projetos',
      closed: 'Agenda fechada para novos projetos',
    },
    headline: {
      lead: 'Sistemas que funcionam ',
      emphasis: 'de verdade',
      trail: ', não só na demo.',
    },
    scrollCue: 'Role para explorar',
  },
  projects: {
    kicker: 'Projetos selecionados',
    heading: 'Cada card abaixo representa um problema real resolvido do início ao fim.',
    viewAll: 'Ver todos os projetos',
    empty: 'Nenhum projeto em destaque por enquanto.',
    detailsCta: 'Ver detalhes',
    repoCta: 'Repositório',
    tagsHeading: 'Tags',
    skillsHeading: 'Habilidades aplicadas',
    backCta: 'Voltar para o início',
    allHeading: 'Todos os projetos',
    allEmpty: 'Nenhum projeto publicado por enquanto.',
    screenshotLabel: 'Captura de tela',
    gallery: {
      label: 'Capturas de tela',
      show: 'Mostrar captura',
      previous: 'Captura anterior',
      next: 'Próxima captura',
      close: 'Fechar',
    },
  },
  timeline: {
    kicker: 'Trajetória',
    heading: 'Formação e experiência, na mesma linha do tempo.',
    kindLabels: {
      professional: 'Profissional',
      academic: 'Acadêmico',
      certification: 'Certificação',
    },
    ongoing: {
      professional: 'atual',
      academic: 'atual',
      certification: 'não expira',
    },
    detailsCta: 'Ver detalhes',
    empty: 'Nada publicado na trajetória ainda.',
    showMore: 'Ver mais da trajetória',
    showMoreError: 'Não foi possível carregar o resto da trajetória. Tente novamente.',
    closeModal: 'Fechar',
    credentialCta: 'Verificar credencial',
    skillsHeading: 'Habilidades',
  },
  skills: {
    kicker: 'Habilidades',
    heading: 'Cada tecnologia, com o lugar onde ela foi usada.',
    viewLabel: 'Visualização',
    orbitView: 'Órbita',
    listView: 'Lista',
    searchLabel: 'Buscar tecnologia',
    searchHint: 'Buscar…',
    clearSearch: 'Limpar busca',
    use: 'uso',
    uses: 'usos',
    related: 'Relacionadas',
    found: 'Encontradas',
    relatedToFound: 'Também relacionadas',
    notFound: 'Nenhuma habilidade com esse nome.',
    hint: 'Quanto mais perto do centro, mais projetos e experiências usam.',
    center: 'Davi Naves',
    filterLabel: 'Categorias',
    allCategories: 'Todas',
    categoryLabels: {
      frontend: 'Frontend',
      backend: 'Backend',
      data: 'Dados',
      tooling: 'Ferramentas',
    },
    empty: 'Nenhuma habilidade publicada por enquanto.',
    project: 'Projeto',
    closeModal: 'Fechar',
  },
  notFound: {
    heading: 'Página não encontrada',
    body: 'A página que você está procurando não existe.',
    backCta: 'Voltar para o início',
  },
  band: {
    label: 'Números',
    statLabels: {
      commits: 'commits públicos',
      pullRequests: 'pull requests públicos',
      coffee: 'xícaras de café este ano',
      years: 'anos codando',
    },
    missingNote: 'Alguns números não puderam ser lidos do GitHub agora.',
    unavailable: 'indisponível',
  },
  closing: {
    headline: {
      lead: 'Vamos construir algo ',
      emphasis: 'bem feito',
      trail: '.',
    },
    action: 'Iniciar conversa',
    linksLabel: 'Redes e contato',
  },
  auth: {
    signInHeading: 'Entrar para editar o site',
    signInBody: 'Só a conta do autor pode publicar conteúdo.',
    signInAction: 'Entrar com GitHub',
    notTheAuthor: 'Não foi possível entrar. Só a conta do autor pode editar este site.',
    consentHeading: 'quer editar este site',
    consentBody: 'Se permitir, poderá:',
    returnsTo: 'Ao permitir, você volta para',
    loopbackWarning:
      'O aplicativo roda neste computador. Permita só se você acabou de iniciar a conexão.',
    scopeLabels: {
      'content:read': 'Ler todo o conteúdo, inclusive rascunhos',
      'content:write': 'Criar, editar, publicar e despublicar',
      'content:delete': 'Apagar conteúdo para sempre',
      offline_access: 'Continuar conectado',
    },
    allow: 'Permitir',
    deny: 'Recusar',
    expired: 'Este pedido expirou ou não é válido. Conecte de novo pelo aplicativo.',
    failed: 'Não foi possível concluir. Tente novamente.',
  },
  loading: {
    messages: {
      projects: 'Carregando projetos…',
      project: 'Carregando projeto…',
      timeline: 'Carregando trajetória…',
      skills: 'Carregando habilidades…',
      band: 'Carregando números…',
      links: 'Carregando contatos…',
    },
    failed: 'Não foi possível carregar esta parte.',
    retry: 'Tentar de novo',
  },
};

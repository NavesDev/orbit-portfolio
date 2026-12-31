/**
 * The portfolio's content, as data.
 *
 * Pure literals — no SQL and no I/O, so the content can be read and reviewed
 * without the mechanics in the way. `run.ts` is what writes it.
 *
 * Every localized value carries both locales. `en-US` is required by the
 * is_localized constraint; a `pt-BR` translation is optional and may lag
 * behind, in which case the field renders its English text (FR-34).
 * The length budgets in data-model.md apply: title 160, category 40, tag 60 in
 * at most 8 items, usage note 240, description 8000 — the CHECK constraints are
 * what catch a violation here, which is exactly why they exist.
 */

export type Locale = 'en-US' | 'pt-BR';

export type Localized = Record<Locale, string>;
export type LocalizedList = Record<Locale, string[]>;

export interface SeedSkill {
  name: string;
  category: 'frontend' | 'backend' | 'tooling' | 'data';
  imageUrl?: string;
  sortOrder: number;
}

/** Skill name → what that skill did here. Keys must exist in `skills`. */
export type SkillUsage = Record<string, Localized>;

export interface SeedProject {
  slug: string;
  title: Localized;
  category: Localized;
  description: Localized;
  tags: LocalizedList;
  visualSvg: string | null;
  imageUrls: readonly string[];
  repoUrl: string | null;
  liveUrl: string | null;
  /** `null` shows no progress bar. */
  progressPercent: number | null;
  startedOn: string;
  endedOn: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  skills: SkillUsage;
}

export interface SeedTimelineEntry {
  kind: 'professional' | 'academic' | 'certification';
  title: Localized;
  organization: string;
  description: Localized;
  credentialUrl: string | null;
  startedOn: string;
  endedOn: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  skills: SkillUsage;
}

export interface SeedSocialLink {
  platform: string;
  url: string;
  iconSvg: string;
  isPublished: boolean;
  sortOrder: number;
}

export interface SeedContent {
  skillRelations: [string, string][];
  skills: SeedSkill[];
  projects: SeedProject[];
  timelineEntries: SeedTimelineEntry[];
  socialLinks: SeedSocialLink[];
}

/**
 * Stroke icons, authored here rather than copied: the prototype uses two-letter
 * text placeholders. `stroke="currentColor"` is what lets a footer link's hover
 * colour reach the icon — an <img> cannot inherit it. Tags are limited to the
 * whitelist in data-model.md § 1 and there is no script and no `on*` handler.
 */
function icon(body: string): string {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24"' +
    ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"' +
    ` stroke-linejoin="round">${body}</svg>`
  );
}

/**
 * A project's decorative visual (U-5): fixed colours rather than
 * `currentColor` — this is a standalone illustration, not an icon inheriting
 * a link's hover state — sized to the card's `4:3` box. Elements may carry a
 * `class` naming one of `IconSvg`'s four whitelisted animations; the
 * `@keyframes` themselves live in `apps/web`.
 */
function projectVisual(body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 225">${body}</svg>`;
}

/**
 * The visual's own background, in the project's own surface colour — each
 * repository brings its palette with it rather than borrowing this site's.
 *
 * Drawn far outside the `300×225` viewBox on purpose. An SVG clips to its
 * viewport, not to its viewBox, so one oversized rectangle covers both boxes
 * the visual is placed in — the card's `4:3` and the detail page's `21:9`,
 * where the viewBox is letterboxed and a rectangle cut to its bounds would
 * leave bands of the container showing down either side.
 */
function surface(colour: string): string {
  return `<rect x="-300" y="-300" width="900" height="825" fill="${colour}"/>`;
}

export const seedContent: SeedContent = {
  skills: [
    // frontend
    { name: 'HTML', category: 'frontend', imageUrl: '/skills/html.png', sortOrder: 0 },
    { name: 'CSS', category: 'frontend', imageUrl: '/skills/css.png', sortOrder: 1 },
    { name: 'JavaScript', category: 'frontend', imageUrl: '/skills/javascript.png', sortOrder: 2 },
    { name: 'TypeScript', category: 'frontend', imageUrl: '/skills/typescript.png', sortOrder: 3 },
    { name: 'React', category: 'frontend', imageUrl: '/skills/react.png', sortOrder: 4 },
    { name: 'Next.js', category: 'frontend', imageUrl: '/skills/next-js.png', sortOrder: 5 },
    { name: 'FreeMarker', category: 'frontend', sortOrder: 6 },
    // backend
    { name: 'Java', category: 'backend', imageUrl: '/skills/java.png', sortOrder: 0 },
    { name: 'Liferay', category: 'backend', sortOrder: 1 },
    { name: 'Hibernate', category: 'backend', imageUrl: '/skills/hibernate.png', sortOrder: 2 },
    { name: 'Ruby on Rails', category: 'backend', imageUrl: '/skills/ruby-on-rails.png', sortOrder: 3 },
    { name: 'Python', category: 'backend', imageUrl: '/skills/python.png', sortOrder: 4 },
    { name: 'Node.js', category: 'backend', imageUrl: '/skills/node-js.png', sortOrder: 5 },
    // data
    { name: 'SQL', category: 'data', imageUrl: '/skills/sql.png', sortOrder: 0 },
    { name: 'PostgreSQL', category: 'data', imageUrl: '/skills/postgresql.png', sortOrder: 1 },
    { name: 'Groovy', category: 'data', imageUrl: '/skills/groovy.png', sortOrder: 2 },
    // tooling
    { name: 'Git', category: 'tooling', imageUrl: '/skills/git.png', sortOrder: 0 },
    { name: 'GitLab', category: 'tooling', imageUrl: '/skills/gitlab.png', sortOrder: 1 },
    { name: 'CI/CD', category: 'tooling', imageUrl: '/skills/ci-cd.png', sortOrder: 2 },
    { name: 'JUnit', category: 'tooling', imageUrl: '/skills/junit.png', sortOrder: 3 },
    { name: 'TDD', category: 'tooling', imageUrl: '/skills/tdd.png', sortOrder: 4 },
    { name: 'Selenium', category: 'tooling', imageUrl: '/skills/selenium.png', sortOrder: 5 },
    { name: 'Claude Code', category: 'tooling', imageUrl: '/skills/claude-code.png', sortOrder: 6 },
    { name: 'Docker', category: 'tooling', imageUrl: '/skills/docker.png', sortOrder: 7 },
    { name: 'Vercel', category: 'tooling', imageUrl: '/skills/vercel.png', sortOrder: 8 },
  ],

  /** Pairs that go together, in either order. */
  skillRelations: [
    ['Java', 'JUnit'],
    ['Java', 'Hibernate'],
    ['Java', 'Liferay'],
    ['Java', 'Groovy'],
    ['Liferay', 'FreeMarker'],
    ['Liferay', 'Groovy'],
    ['SQL', 'PostgreSQL'],
    ['SQL', 'Hibernate'],
    ['HTML', 'CSS'],
    ['HTML', 'JavaScript'],
    ['CSS', 'JavaScript'],
    ['JavaScript', 'TypeScript'],
    ['JavaScript', 'Node.js'],
    ['TypeScript', 'React'],
    ['React', 'Next.js'],
    ['Next.js', 'Vercel'],
    ['JUnit', 'TDD'],
    ['JUnit', 'Selenium'],
    ['Git', 'GitLab'],
    ['GitLab', 'CI/CD'],
    ['Docker', 'CI/CD'],
  ],

  projects: [
    {
      slug: 'alfred',
      title: { 'pt-BR': 'Alfred', 'en-US': 'Alfred' },
      category: {
        'pt-BR': 'Assistente de voz com IA',
        'en-US': 'AI voice assistant',
      },
      description: {
        'pt-BR': [
          'Assistente de voz que coordena vários agentes de IA em paralelo, cada um no seu projeto, e conta em voz alta o que ficou pronto.',
          '',
          '- **Voz na própria máquina:** a ativação, a transcrição e a fala são locais. Só o raciocínio usa a nuvem.',
          '- **Agentes em paralelo:** cada sessão do Claude Code trabalha em um projeto e em uma git worktree só dela.',
          '- **Apresentação dos resultados:** a sessão entrega um relatório e os arquivos, que abrem em tela grande quando pedidos.',
          '- **Seguro por padrão:** o agente principal não tem terminal nem ferramentas de edição.',
        ].join('\n'),
        'en-US': [
          'A voice assistant that coordinates several AI agents in parallel, each on its own project, and says out loud what is done.',
          '',
          '- **Voice on the machine itself:** wake word, transcription and speech are local. Only the reasoning uses the cloud.',
          '- **Agents in parallel:** each Claude Code session works on one project, in a git worktree of its own.',
          '- **Results presented:** a session delivers a report and its files, which open full size on request.',
          '- **Safe by default:** the main agent has no shell and no editing tools.',
        ].join('\n'),
      },
      tags: {
        'pt-BR': ['Python', 'FastAPI', 'Claude Agent SDK', 'Whisper', 'React', 'Tauri'],
        'en-US': ['Python', 'FastAPI', 'Claude Agent SDK', 'Whisper', 'React', 'Tauri'],
      },
      imageUrls: ['/projects/alfred.webp', '/projects/alfred-2.webp', '/projects/alfred-3.webp'],
      visualSvg: null,
      repoUrl: 'https://github.com/NavesDev/AlfredAgent',
      liveUrl: null,
      progressPercent: null,
      startedOn: '2026-10-01',
      endedOn: null,
      isFeatured: true,
      isPublished: true,
      sortOrder: 0,
      skills: {
        Python: {
          'pt-BR': 'Servidor em FastAPI: escuta, transcreve, decide quem atende o pedido e coordena as sessões.',
          'en-US': 'A FastAPI server that listens, transcribes, decides who takes the request and coordinates the sessions.',
        },
        'Claude Code': {
          'pt-BR': 'Cada sessão é um agente do Claude Code, aberto e acompanhado pelo Claude Agent SDK.',
          'en-US': 'Each session is a Claude Code agent, opened and followed through the Claude Agent SDK.',
        },
        React: {
          'pt-BR': 'Painel das sessões, dos projetos e dos resultados, usado também pelo aplicativo de desktop.',
          'en-US': 'The panel for sessions, projects and results, which the desktop app also uses.',
        },
        TypeScript: {
          'pt-BR': 'Todo o painel, incluindo os eventos em tempo real que chegam do servidor.',
          'en-US': 'The whole panel, including the real-time events that arrive from the server.',
        },
      },
    },
    {
      slug: 'recurve',
      title: { 'pt-BR': 'Recurve', 'en-US': 'Recurve' },
      category: { 'pt-BR': 'Cobrança recorrente', 'en-US': 'Recurring billing' },
      description: {
        'pt-BR': [
          'Motor de cobrança recorrente que reúne planos, assinantes e pagamentos, com um painel para quem opera.',
          '',
          '- **Pagamentos pelo Asaas:** os avisos chegam por webhook, e o operador também pode sincronizar manualmente.',
          '- **Controle de concorrência:** duas alterações no mesmo pagamento não se sobrescrevem.',
          '- **Permissões por ação:** cada operador só acessa o que a sua permissão libera.',
          '- **API documentada:** contrato em OpenAPI, com testes unitários e de integração.',
        ].join('\n'),
        'en-US': [
          'A recurring billing engine that brings plans, subscribers and payments together, with a panel for its operators.',
          '',
          '- **Payments through Asaas:** notices arrive by webhook, and an operator can also synchronize manually.',
          '- **Concurrency control:** two changes to the same payment do not overwrite each other.',
          '- **Permissions per action:** each operator reaches only what their permission allows.',
          '- **A documented API:** an OpenAPI contract, with unit and integration tests.',
        ].join('\n'),
      },
      tags: {
        'pt-BR': ['Java', 'Spring Boot', 'PostgreSQL', 'Elasticsearch', 'React'],
        'en-US': ['Java', 'Spring Boot', 'PostgreSQL', 'Elasticsearch', 'React'],
      },
      imageUrls: ['/projects/recurve.webp', '/projects/recurve-2.webp', '/projects/recurve-3.webp'],
      visualSvg: null,
      repoUrl: 'https://github.com/NavesDev/recurve',
      liveUrl: null,
      progressPercent: null,
      startedOn: '2026-09-14',
      endedOn: null,
      isFeatured: true,
      isPublished: true,
      sortOrder: 1,
      skills: {
        Java: {
          'pt-BR': 'Servidor em Spring Boot, dividido em camadas e por funcionalidade.',
          'en-US': 'A Spring Boot server, split into layers and by feature.',
        },
        Hibernate: {
          'pt-BR': 'Mapeamento das entidades e bloqueio otimista nos pagamentos.',
          'en-US': 'Entity mapping, and optimistic locking on payments.',
        },
        PostgreSQL: {
          'pt-BR': 'Banco principal, com o esquema versionado por migrations do Flyway.',
          'en-US': 'The main database, with its schema versioned by Flyway migrations.',
        },
        React: {
          'pt-BR': 'Painel em que os operadores cuidam de planos, assinantes e pagamentos.',
          'en-US': 'The panel where operators manage plans, subscribers and payments.',
        },
        JUnit: {
          'pt-BR': 'Testes unitários e de integração do servidor.',
          'en-US': 'Unit and integration tests of the server.',
        },
        Docker: {
          'pt-BR': 'PostgreSQL e Elasticsearch locais, com Docker Compose.',
          'en-US': 'Local PostgreSQL and Elasticsearch, with Docker Compose.',
        },
      },
    },
    {
      slug: 'orbit-portfolio',
      title: { 'pt-BR': 'Orbit Portfolio', 'en-US': 'Orbit Portfolio' },
      category: { 'pt-BR': 'Portfólio pessoal', 'en-US': 'Personal portfolio' },
      description: {
        'pt-BR': [
          'Este site. Um portfólio bilíngue construído sobre conteúdo persistido, não sobre literais no código.',
          '',
          '- **Arquitetura limpa** em um monorepo de três pacotes: o domínio não conhece framework nem driver.',
          '- **Bilíngue por dado**, não por arquivo de tradução: cada coluna traduzida é `jsonb` com uma chave por locale e `pt-BR` como fallback garantido.',
          '- **SQL escrito à mão**, sem ORM — migrations forward-only e um seed re-executável.',
          '- **Testado por camada**: invariantes de domínio em memória, constraints e migrations contra um PostgreSQL real.',
        ].join('\n'),
        'en-US': [
          'This site. A bilingual portfolio built on persisted content rather than on literals in the code.',
          '',
          '- **Clean architecture** across a three-package monorepo: the domain knows neither framework nor driver.',
          '- **Bilingual by data**, not by translation file: every translated column is `jsonb` keyed by locale, with `pt-BR` as a guaranteed fallback.',
          '- **Hand-written SQL**, no ORM — forward-only migrations and a re-runnable seed.',
          '- **Tested per layer**: domain invariants in memory, constraints and migrations against a real PostgreSQL.',
        ].join('\n'),
      },
      tags: {
        'pt-BR': ['Next.js', 'TypeScript', 'PostgreSQL', 'Arquitetura limpa', 'Bilíngue'],
        'en-US': ['Next.js', 'TypeScript', 'PostgreSQL', 'Clean architecture', 'Bilingual'],
      },
      // This site's own palette: paper `--bg` under `--blue` line work. A planet
      // on its ring for the name, scattered through the hero's particle field.
      imageUrls: [
        '/projects/orbit-portfolio.webp',
        '/projects/orbit-portfolio-2.webp',
        '/projects/orbit-portfolio-3.webp',
        '/projects/orbit-portfolio-4.webp',
      ],
      visualSvg: projectVisual(
        surface('rgb(250,250,248)') +
          '<circle cx="52" cy="52" r="2" fill="rgb(37,106,191)" opacity="0.22"/>' +
          '<circle cx="96" cy="34" r="1.5" fill="rgb(37,106,191)" opacity="0.16"/>' +
          '<circle cx="246" cy="176" r="2" fill="rgb(37,106,191)" opacity="0.2"/>' +
          '<circle cx="68" cy="188" r="1.5" fill="rgb(37,106,191)" opacity="0.16"/>' +
          '<circle cx="262" cy="58" r="1.5" fill="rgb(37,106,191)" opacity="0.14"/>' +
          '<path d="M60,112 A90,26 0 1,0 240,112 A90,26 0 1,0 60,112" fill="none"' +
          ' stroke="rgb(37,106,191)" stroke-width="1.5" opacity="0.45"/>' +
          '<circle cx="150" cy="112" r="34" fill="none" stroke="rgb(37,106,191)" stroke-width="2"/>' +
          '<circle class="orbit-pulse" cx="228" cy="98" r="5" fill="rgb(37,106,191)"/>',
      ),
      repoUrl: 'https://github.com/NavesDev/orbit-portfolio',
      liveUrl: null,
      progressPercent: 100,
      startedOn: '2026-08-08',
      endedOn: null,
      isFeatured: false,
      isPublished: true,
      sortOrder: 3,
      skills: {
        'Next.js': {
          'pt-BR':
            'App Router com Server Components por padrão: os dados são buscados no servidor e descem como props já resolvidas em um idioma.',
          'en-US': 'App Router with Server Components by default: data is fetched on the server and passed down already resolved to one language.',
        },
        React: {
          'pt-BR':
            'Apenas as peças interativas são Client Components — o seletor de idioma, o campo de partículas do hero e os modais.',
          'en-US': 'Only the interactive pieces are Client Components — the language switcher, the hero particle field and the modals.',
        },
        TypeScript: {
          'pt-BR':
            'Configuração estrita com noUncheckedIndexedAccess e exactOptionalPropertyTypes: uma tradução faltando vira erro de tipo, não uma tela em branco.',
          'en-US': 'Strict setup with noUncheckedIndexedAccess and exactOptionalPropertyTypes: a missing translation is a type error, not a blank screen.',
        },
        PostgreSQL: {
          'pt-BR':
            'Seis tabelas, dois enums nativos e colunas jsonb por locale, validadas por funções is_localized como segunda linha de defesa do domínio.',
          'en-US': 'Six tables, two native enums and per-locale jsonb columns, validated by is_localized functions as the domain’s second line of defence.',
        },
        SQL: {
          'pt-BR':
            'Escrito à mão, sem ORM. Migrations forward-only aplicadas por um runner de quarenta linhas com um ledger que decide o que já rodou.',
          'en-US': 'Hand-written, no ORM. Forward-only migrations applied by a forty-line runner whose ledger decides what has already run.',
        },
        CSS: {
          'pt-BR':
            'Tokens de design em custom properties, layout responsivo de 380 px ao desktop e transições de página com a View Transition API.',
          'en-US': 'Design tokens as custom properties, a layout responsive from 380 px to desktop, and page transitions through the View Transition API.',
        },
        'Node.js': {
          'pt-BR':
            'Runner de migrations e seed executados direto do TypeScript pelo type stripping nativo do Node 24, sem passo de build.',
          'en-US': 'The migration runner and the seed run straight from TypeScript through Node 24’s native type stripping, with no build step.',
        },
        Docker: {
          'pt-BR':
            'Compose sobe o PostgreSQL 16 usado tanto no desenvolvimento local quanto pelos testes de integração.',
          'en-US': 'Compose brings up the PostgreSQL 16 used both for local development and by the integration tests.',
        },
        Vercel: {
          'pt-BR':
            'Deploy contínuo a partir do Git, com preview por pull request. Nenhum agente publica — produção vem da integração, não da CLI.',
          'en-US': 'Continuous deployment from Git with a preview per pull request. No agent publishes — production comes from the integration, not the CLI.',
        },
        Git: {
          'pt-BR':
            'Uma issue por tarefa, branches nomeadas pelo número da issue e Conventional Commits com escopo por pacote.',
          'en-US': 'One issue per task, branches named after the issue number, and Conventional Commits scoped by package.',
        },
        'CI/CD': {
          'pt-BR':
            'Cinco passos em cada push: install travado no lockfile, typecheck, testes unitários, integração contra um PostgreSQL de serviço e build.',
          'en-US': 'Five steps on every push: lockfile-frozen install, typecheck, unit tests, integration against a service PostgreSQL, and build.',
        },
        TDD: {
          'pt-BR':
            'O teste que prova a rejeição vem antes da constraint. As migrations foram fechadas contra uma suíte que já exigia cada CHECK.',
          'en-US': 'The test proving a rejection comes before the constraint. The migrations closed against a suite that already demanded every CHECK.',
        },
        'Claude Code': {
          'pt-BR':
            'Documentação normativa antes do código e skills versionadas no repositório, para que o agente siga as decisões já tomadas em vez de reinventá-las.',
          'en-US': 'Normative documentation before code, and skills versioned in the repository, so the agent follows decisions already made instead of reinventing them.',
        },
      },
    },
    {
      slug: 'navi',
      title: { 'pt-BR': 'Navi', 'en-US': 'Navi' },
      category: {
        'pt-BR': 'Sistema pessoal com IA',
        'en-US': 'AI personal operating system',
      },
      description: {
        'pt-BR': [
          'Sistema pessoal com IA que começa pelas finanças: você conversa, e ele registra, busca e organiza os gastos.',
          '',
          '- **Chat que age:** o pedido em linguagem natural vira uma ação no banco, como buscar, registrar, editar ou apagar um gasto.',
          '- **Orçamento por categoria:** o limite de cada categoria aparece ao lado do que já foi gasto.',
          '- **Monorepo:** o aplicativo, o painel web e a API ficam juntos, com tipos e utilitários compartilhados.',
        ].join('\n'),
        'en-US': [
          'A personal AI system that starts with finances: you talk to it, and it records, finds and organizes your expenses.',
          '',
          '- **A chat that acts:** a request in plain language becomes an action on the database, such as finding, recording, editing or deleting an expense.',
          '- **Budgets per category:** each category shows its limit next to what was already spent.',
          '- **A monorepo:** the app, the web dashboard and the API live together, with shared types and utilities.',
        ].join('\n'),
      },
      tags: {
        'pt-BR': ['React Native', 'Expo', 'Ruby on Rails', 'PostgreSQL', 'OpenAI API', 'Monorepo'],
        'en-US': ['React Native', 'Expo', 'Ruby on Rails', 'PostgreSQL', 'OpenAI API', 'Monorepo'],
      },
      // The repository's own identity, not an invented one: `DESIGN.md` names
      // the system "Quiet Luxury Financial AI" — champagne line work on
      // `#131313`, never blue. An N in one unbroken stroke — down, across,
      // up — with the arrow crossing it and breaking out past the top right,
      // which is `apps/mobile/assets/navi-mark.png` reduced to what survives
      // at card size. Drawn as two mirrored blades it read as an M: two peaks
      // and a valley between them are not the letter the project is named for.
      imageUrls: [
        '/projects/navi.webp',
        '/projects/navi-2.webp',
        '/projects/navi-3.webp',
      ],
      visualSvg: projectVisual(
        surface('#131313') +
          '<path d="M104,158 L104,74 L196,158 L196,74" fill="none" stroke="#d4c5b9"' +
          ' stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
          '<line class="orbit-drift" x1="122" y1="152" x2="206" y2="64" stroke="#f1e1d4"' +
          ' stroke-width="2.5" stroke-linecap="round"/>' +
          '<polyline class="orbit-drift" points="182,62 208,62 208,88" fill="none"' +
          ' stroke="#f1e1d4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
      ),
      repoUrl: 'https://github.com/NavesDev/Navi',
      liveUrl: null,
      progressPercent: 70,
      startedOn: '2026-06-16',
      endedOn: null,
      isFeatured: true,
      isPublished: true,
      sortOrder: 2,
      skills: {
        'Ruby on Rails': {
          'pt-BR': 'API com autenticação, finanças e o chat, que valida e executa as ações pedidas ao modelo.',
          'en-US': 'The API: authentication, finances, and the chat, which validates and runs the actions the model asks for.',
        },
        React: {
          'pt-BR': 'Aplicativo em React Native com Expo e painel web com Vite.',
          'en-US': 'The mobile app in React Native with Expo, and the web dashboard with Vite.',
        },
        PostgreSQL: {
          'pt-BR': 'Guarda usuários, gastos, categorias e orçamentos.',
          'en-US': 'Stores users, expenses, categories and budgets.',
        },
        TypeScript: {
          'pt-BR': 'Camada de interface e os tipos compartilhados entre os pacotes do monorepo.',
          'en-US': 'The interface layer and the types shared across the monorepo’s packages.',
        },
        Docker: {
          'pt-BR': 'Ambiente local com Docker Compose e publicação da API em contêiner.',
          'en-US': 'The local environment with Docker Compose, and the API shipped as a container.',
        },
        Git: {
          'pt-BR': 'Histórico único do monorepo, com commits escopados por módulo.',
          'en-US': 'One history for the monorepo, with commits scoped per module.',
        },
      },
    },
    {
      slug: 'personal-dashboard',
      title: { 'pt-BR': 'Personal Dashboard', 'en-US': 'Personal Dashboard' },
      category: { 'pt-BR': 'Painel pessoal', 'en-US': 'Personal dashboard' },
      description: {
        'pt-BR': [
          'Painel pessoal que reúne rotina, hábitos e acompanhamento de estudos em uma única tela.',
          '',
          '- **Uma tela em vez de cinco abas**: o que precisa de atenção hoje aparece primeiro.',
          '- **Componentes tipados** e estado local previsível, sem biblioteca de estado global.',
          '- Precursor direto das decisões de front-end reaproveitadas neste portfólio.',
        ].join('\n'),
        'en-US': [
          'A personal dashboard bringing routine, habits and study tracking onto a single screen.',
          '',
          '- **One screen instead of five tabs**: whatever needs attention today comes first.',
          '- **Typed components** and predictable local state, with no global state library.',
          '- The direct precursor to the front-end decisions reused in this portfolio.',
        ].join('\n'),
      },
      tags: {
        'pt-BR': ['TypeScript', 'React', 'Produtividade', 'Interface'],
        'en-US': ['TypeScript', 'React', 'Productivity', 'Interface'],
      },
      // The extension's actual new-tab screen, not a gauge: the `zinc` theme it
      // ships with (`src/themes/index.ts`) — `#0d0d0f` under `#1c1c21` cards
      // on `#2a2a32` hairlines, cyan `#22d3ee` accent — laid out as the
      // README's screenshot has it. Clock, search field, quick links, then the
      // widget grid.
      //
      // Deliberately still. A new tab is a screen at rest, and the one moving
      // part here was a pulsing dot on a widget header — motion that stood for
      // nothing the extension does.
      imageUrls: [
        '/projects/personal-dashboard.webp',
        '/projects/personal-dashboard-2.webp',
        '/projects/personal-dashboard-3.webp',
        '/projects/personal-dashboard-4.webp',
      ],
      visualSvg: projectVisual(
        surface('#0d0d0f') +
          '<circle cx="150" cy="42" r="16" fill="none" stroke="#22d3ee" stroke-width="2"/>' +
          '<line x1="150" y1="42" x2="150" y2="32" stroke="#22d3ee" stroke-width="2"' +
          ' stroke-linecap="round"/>' +
          '<line x1="150" y1="42" x2="158" y2="46" stroke="#22d3ee" stroke-width="2"' +
          ' stroke-linecap="round"/>' +
          '<rect x="88" y="70" width="124" height="18" rx="9" fill="#1c1c21" stroke="#2a2a32"/>' +
          '<circle cx="100" cy="79" r="3.5" fill="none" stroke="#8c8c9e" stroke-width="1.5"/>' +
          '<rect x="112" y="96" width="34" height="12" rx="6" fill="#1c1c21" stroke="#2a2a32"/>' +
          '<rect x="152" y="96" width="34" height="12" rx="6" fill="#1c1c21" stroke="#2a2a32"/>' +
          '<rect x="42" y="120" width="102" height="70" rx="8" fill="#1c1c21" stroke="#2a2a32"/>' +
          '<circle cx="56" cy="134" r="4" fill="#22d3ee"/>' +
          '<rect x="66" y="132" width="34" height="4" rx="2" fill="#8c8c9e" opacity="0.5"/>' +
          '<rect x="56" y="150" width="74" height="4" rx="2" fill="#8c8c9e" opacity="0.3"/>' +
          '<rect x="56" y="162" width="62" height="4" rx="2" fill="#8c8c9e" opacity="0.3"/>' +
          '<rect x="56" y="174" width="48" height="4" rx="2" fill="#8c8c9e" opacity="0.3"/>' +
          '<rect x="156" y="120" width="102" height="32" rx="8" fill="#1c1c21" stroke="#2a2a32"/>' +
          '<circle cx="170" cy="132" r="4" fill="#818cf8"/>' +
          '<rect x="180" y="130" width="30" height="4" rx="2" fill="#8c8c9e" opacity="0.5"/>' +
          '<rect x="170" y="142" width="62" height="4" rx="2" fill="#8c8c9e" opacity="0.3"/>' +
          '<rect x="156" y="158" width="102" height="32" rx="8" fill="#1c1c21" stroke="#2a2a32"/>' +
          '<circle cx="170" cy="170" r="4" fill="#22d3ee"/>' +
          '<rect x="180" y="168" width="30" height="4" rx="2" fill="#8c8c9e" opacity="0.5"/>' +
          '<rect x="170" y="180" width="54" height="4" rx="2" fill="#8c8c9e" opacity="0.3"/>',
      ),
      repoUrl: 'https://github.com/NavesDev/Personal-Dashboard',
      liveUrl: null,
      progressPercent: 80,
      startedOn: '2026-04-28',
      endedOn: null,
      isFeatured: false,
      isPublished: true,
      sortOrder: 4,
      skills: {
        TypeScript: {
          'pt-BR':
            'Tipagem estrita nos modelos do painel: um widget sem os dados que declara não compila.',
          'en-US': 'Strict typing across the dashboard models: a widget missing the data it declares does not compile.',
        },
        React: {
          'pt-BR':
            'Composição em vez de props booleanas — cada widget é montado a partir de peças menores em vez de configurado por flags.',
          'en-US': 'Composition instead of boolean props — each widget is assembled from smaller pieces rather than configured by flags.',
        },
        'Next.js': {
          'pt-BR': 'Roteamento e build da aplicação, com as páginas estáticas por padrão.',
          'en-US': 'Routing and build for the application, with pages static by default.',
        },
        CSS: {
          'pt-BR':
            'Grade responsiva que reordena os cartões conforme a largura, sem esconder informação no celular.',
          'en-US': 'A responsive grid that reorders the cards by width without hiding information on a phone.',
        },
        HTML: {
          'pt-BR':
            'Marcação semântica com regiões nomeadas, para que o painel seja navegável por leitor de tela.',
          'en-US': 'Semantic markup with named regions, so the dashboard is navigable by screen reader.',
        },
        Git: {
          'pt-BR': 'Versionamento com commits pequenos por widget entregue.',
          'en-US': 'Versioned with small commits, one per delivered widget.',
        },
        Vercel: {
          'pt-BR': 'Publicação a partir do repositório, com preview a cada mudança.',
          'en-US': 'Published from the repository, with a preview on every change.',
        },
      },
    },
  ],

  timelineEntries: [
    {
      kind: 'professional',
      title: {
        'pt-BR': 'Desenvolvedor Backend Júnior',
        'en-US': 'Junior Backend Developer',
      },
      organization: 'Sea Tecnologia',
      description: {
        'pt-BR': 'Contratado depois de um ano de estágio na mesma empresa.',
        'en-US': 'Hired after a one-year internship at the same company.',
      },
      credentialUrl: null,
      startedOn: '2027-01-01',
      endedOn: null,
      isFeatured: true,
      isPublished: true,
      sortOrder: 0,
      skills: {},
    },
    {
      kind: 'professional',
      title: {
        'pt-BR': 'Estagiário de Desenvolvimento',
        'en-US': 'Software Development Intern',
      },
      organization: 'Sea Tecnologia',
      description: {
        'pt-BR': [
          'Projetos de larga escala para o GDF (Governo do Distrito Federal) e o SESC/DF.',
          '',
          '- **Backend Java/Liferay:** mais de 10 endpoints REST desenvolvidos e mais de 10 bugs corrigidos em portais governamentais de larga escala, aplicando Java, FreeMarker, Hibernate, JUnit, MVC e princípios SOLID.',
          '- **Refatoração:** mais de 5 módulos refatorados com Design Patterns e boas práticas, melhorando manutenibilidade e legibilidade — trabalho contínuo.',
          '- **Testes:** mais de 50 testes unitários e de integração escritos seguindo Triple A, TDD e FIRST, tornando as entregas mais resilientes.',
          '- **Desenvolvimento com IA:** uso de Claude Code para acelerar desenvolvimento, testes e ajustes, com revisão própria e de líderes técnicos — mais de 200 commits e 40 pull requests.',
          '- **Automação com IA:** engenharia de prompt e criação de skills e plugins de IA, com Cursor, Antigravity e GitHub Copilot.',
          '- **Stack complementar:** HTML, CSS e JavaScript; consultas com SQL, ORMs e Groovy; sistema de gerência em Ruby on Rails; versionamento com Git e GitLab.',
        ].join('\n'),
        'en-US': [
          'Large-scale projects for the Federal District Government (GDF) and SESC/DF.',
          '',
          '- **Java/Liferay backend:** more than 10 REST endpoints delivered and more than 10 bugs fixed across large-scale government portals, using Java, FreeMarker, Hibernate, JUnit, MVC and SOLID principles.',
          '- **Refactoring:** more than 5 modules refactored with design patterns and sound practice, improving maintainability and readability — ongoing work.',
          '- **Testing:** more than 50 unit and integration tests written under Triple A, TDD and FIRST, making deliveries more resilient.',
          '- **Development with AI:** Claude Code used to speed up development, testing and adjustments, reviewed by me and by technical leads — more than 200 commits and 40 pull requests.',
          '- **Automation with AI:** prompt engineering plus authored AI skills and plugins, with Cursor, Antigravity and GitHub Copilot.',
          '- **Supporting stack:** HTML, CSS and JavaScript; queries with SQL, ORMs and Groovy; a management system in Ruby on Rails; versioning with Git and GitLab.',
        ].join('\n'),
      },
      credentialUrl: null,
      startedOn: '2025-12-01',
      endedOn: '2026-12-31',
      isFeatured: true,
      isPublished: true,
      sortOrder: 0,
      skills: {
        Java: {
          'pt-BR':
            'Linguagem dos portais do GDF e do SESC/DF: mais de 10 endpoints REST entregues sobre MVC e princípios SOLID.',
          'en-US': 'The language of the GDF and SESC/DF portals: more than 10 REST endpoints delivered on MVC and SOLID principles.',
        },
        Liferay: {
          'pt-BR':
            'Plataforma dos portais governamentais em que os módulos foram desenvolvidos, corrigidos e refatorados.',
          'en-US': 'The platform behind the government portals where the modules were built, fixed and refactored.',
        },
        Hibernate: {
          'pt-BR':
            'Mapeamento objeto-relacional das entidades dos portais, incluindo os ajustes de consulta feitos durante a correção de bugs.',
          'en-US': 'Object-relational mapping for the portals’ entities, including the query fixes made while resolving bugs.',
        },
        FreeMarker: {
          'pt-BR':
            'Camada de template dos portais Liferay, onde os dados do backend viram a página que o cidadão lê.',
          'en-US': 'The template layer of the Liferay portals, where backend data becomes the page a citizen reads.',
        },
        JUnit: {
          'pt-BR':
            'Ferramenta dos mais de 50 testes unitários e de integração escritos para os módulos entregues.',
          'en-US': 'The tool behind the 50-plus unit and integration tests written for the delivered modules.',
        },
        TDD: {
          'pt-BR':
            'Testes escritos antes do código, seguindo Triple A e FIRST — a suíte é o que sustenta a refatoração contínua dos módulos.',
          'en-US': 'Tests written before the code, under Triple A and FIRST — the suite is what sustains the ongoing refactoring of the modules.',
        },
        SQL: {
          'pt-BR':
            'Consultas diretas ao banco dos portais para diagnóstico de bugs e conferência de dados em produção.',
          'en-US': 'Direct queries against the portals’ database to diagnose bugs and check production data.',
        },
        Groovy: {
          'pt-BR':
            'Scripts de consulta e manipulação de dados sobre a base dos portais, fora do caminho da aplicação.',
          'en-US': 'Query and data-manipulation scripts over the portals’ database, outside the application path.',
        },
        'Ruby on Rails': {
          'pt-BR': 'Sistema interno de gerência mantido em paralelo aos portais Java.',
          'en-US': 'An internal management system maintained alongside the Java portals.',
        },
        HTML: {
          'pt-BR': 'Marcação das telas dos portais, integrada aos templates FreeMarker.',
          'en-US': 'Markup for the portal screens, integrated into the FreeMarker templates.',
        },
        CSS: {
          'pt-BR': 'Estilos das telas dos portais, dentro do tema da plataforma.',
          'en-US': 'Styling for the portal screens, within the platform’s theme.',
        },
        JavaScript: {
          'pt-BR': 'Comportamento das telas dos portais e integração com os endpoints REST entregues.',
          'en-US': 'Behaviour of the portal screens and integration with the REST endpoints delivered.',
        },
        Git: {
          'pt-BR':
            'Versionamento do trabalho: mais de 200 commits e 40 pull requests revisados por líderes técnicos.',
          'en-US': 'Versioning the work: more than 200 commits and 40 pull requests reviewed by technical leads.',
        },
        GitLab: {
          'pt-BR': 'Onde os merge requests foram abertos e revisados pela equipe.',
          'en-US': 'Where the merge requests were opened and reviewed by the team.',
        },
        'Claude Code': {
          'pt-BR':
            'Acelerou desenvolvimento, testes e ajustes, sempre com revisão própria e de líderes técnicos antes do merge.',
          'en-US': 'Sped up development, testing and adjustments, always reviewed by me and by technical leads before merge.',
        },
      },
    },
    {
      kind: 'professional',
      title: { 'pt-BR': 'Jovem Aprendiz', 'en-US': 'Young Apprentice' },
      organization: 'Neo Energia',
      description: {
        'pt-BR': [
          '- **Automações em Python:** Selenium como biblioteca padrão para automações administrativas e coleta de dados na web.',
          '- **Automação de cadastros:** unifiquei em uma única automação um cadastro que era feito manualmente em 3 plataformas diferentes, economizando cerca de 50 horas por mês da equipe.',
          '- **Automação de coleta de dados:** automação para scraping e download em massa de conteúdos, eliminando mais de 100 horas por mês antes gastas manualmente.',
          '- **Gestão de dados e apresentação de resultados** para a equipe em Excel, Canva e PowerPoint.',
        ].join('\n'),
        'en-US': [
          '- **Automation in Python:** Selenium as the default library for administrative automation and web data collection.',
          '- **Registration automation:** folded a registration done by hand across 3 different platforms into a single automation, saving the team roughly 50 hours a month.',
          '- **Data collection automation:** scraping and bulk download of content, eliminating more than 100 hours a month previously spent by hand.',
          '- **Data handling and reporting** to the team through Excel, Canva and PowerPoint.',
        ].join('\n'),
      },
      credentialUrl: null,
      startedOn: '2025-06-01',
      endedOn: '2025-12-31',
      isFeatured: true,
      isPublished: true,
      sortOrder: 1,
      skills: {
        Python: {
          'pt-BR':
            'Linguagem de todas as automações: cadastro unificado, scraping e download em massa, mais de 150 horas por mês devolvidas à equipe.',
          'en-US': 'The language of every automation: unified registration, scraping and bulk download — over 150 hours a month handed back to the team.',
        },
        Selenium: {
          'pt-BR':
            'Biblioteca padrão para dirigir o navegador nas três plataformas de cadastro e na coleta de conteúdo.',
          'en-US': 'The default library for driving the browser across the three registration platforms and the content collection.',
        },
        SQL: {
          'pt-BR':
            'Consultas para conferir e consolidar os dados coletados antes de virarem relatório.',
          'en-US': 'Queries to check and consolidate the collected data before it became a report.',
        },
      },
    },
    {
      kind: 'academic',
      title: {
        'pt-BR': 'Superior em Análise e Desenvolvimento de Sistemas',
        'en-US': 'Associate Degree in Systems Analysis and Development',
      },
      organization: 'Universidade Paulista (UNIP)',
      description: {
        'pt-BR':
          'Cursando o 4º de 4 semestres. Base em algoritmos, estruturas de dados, engenharia de software, banco de dados e desenvolvimento web.',
        'en-US': 'In the 4th of 4 semesters. Grounding in algorithms, data structures, software engineering, databases and web development.',
      },
      credentialUrl: null,
      startedOn: '2025-02-01',
      endedOn: null,
      isFeatured: true,
      isPublished: true,
      sortOrder: 2,
      skills: {
        SQL: {
          'pt-BR':
            'Modelagem relacional e normalização — a base que sustenta o esquema deste portfólio.',
          'en-US': 'Relational modelling and normalisation — the grounding behind this portfolio’s own schema.',
        },
        Java: {
          'pt-BR':
            'Programação orientada a objetos e estruturas de dados nas disciplinas de fundamentos.',
          'en-US': 'Object-oriented programming and data structures in the foundational courses.',
        },
        JavaScript: {
          'pt-BR': 'Desenvolvimento web nas disciplinas de front-end.',
          'en-US': 'Web development in the front-end courses.',
        },
      },
    },
    {
      kind: 'academic',
      title: {
        'pt-BR': 'Técnico em Tecnologia da Informação',
        'en-US': 'Technical Diploma in Information Technology',
      },
      organization: 'Centro de Ensino Médio Integrado do Cruzeiro (CEMIC)',
      description: {
        'pt-BR':
          'Concluído em 6 semestres, integrado ao ensino médio. Primeiro contato com programação, redes e desenvolvimento web.',
        'en-US': 'Completed over 6 semesters, integrated with secondary education. First contact with programming, networking and web development.',
      },
      credentialUrl: null,
      startedOn: '2022-02-01',
      endedOn: '2024-12-31',
      isFeatured: false,
      isPublished: true,
      sortOrder: 3,
      skills: {
        HTML: {
          'pt-BR': 'Primeiras páginas escritas à mão, antes de qualquer framework.',
          'en-US': 'The first pages written by hand, before any framework.',
        },
        CSS: {
          'pt-BR': 'Layout e responsividade nas disciplinas de desenvolvimento web.',
          'en-US': 'Layout and responsiveness in the web development courses.',
        },
        JavaScript: {
          'pt-BR': 'Lógica de programação e interatividade nas primeiras aplicações.',
          'en-US': 'Programming logic and interactivity in the first applications.',
        },
        SQL: {
          'pt-BR': 'Modelagem e consultas em banco de dados relacional.',
          'en-US': 'Modelling and querying in a relational database.',
        },
      },
    },
    {
      kind: 'certification',
      title: {
        'pt-BR': 'Java Development — Nano Course (60 h)',
        'en-US': 'Java Development — Nano Course (60 h)',
      },
      organization: 'FIAP',
      description: {
        'pt-BR':
          'Nano Course de 60 horas em desenvolvimento Java, concluído em 25 de julho de 2026. Não expira.',
        'en-US': 'A 60-hour Nano Course in Java development, completed on 25 July 2026. It does not expire.',
      },
      credentialUrl: null,
      startedOn: '2026-07-25',
      endedOn: null,
      isFeatured: true,
      isPublished: true,
      sortOrder: 4,
      skills: {
        Java: {
          'pt-BR':
            'Sessenta horas de desenvolvimento Java, reforçando a base usada diariamente nos portais Liferay.',
          'en-US': 'Sixty hours of Java development, reinforcing the base used daily on the Liferay portals.',
        },
      },
    },
  ],

  socialLinks: [
    {
      platform: 'github',
      url: 'https://github.com/NavesDev',
      iconSvg: icon(
        '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54' +
          ' 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0' +
          ' 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3' +
          ' 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>',
      ),
      isPublished: true,
      sortOrder: 0,
    },
    {
      platform: 'linkedin',
      url: 'https://www.linkedin.com/in/davi-de-sousa-naves-b63b12351/',
      iconSvg: icon(
        '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>' +
          '<rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
      ),
      isPublished: true,
      sortOrder: 1,
    },
    {
      platform: 'email',
      url: 'mailto:davinaves.2006@gmail.com',
      iconSvg: icon(
        '<rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2 7 12 14 22 7"/>',
      ),
      isPublished: true,
      sortOrder: 2,
    },
  ],
};

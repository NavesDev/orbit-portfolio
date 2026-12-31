-- Brings the content in line with the author's résumé. The home page features
-- Alfred, Recurve and Navi, and the other two projects keep their pages. Navi
-- stops naming a stack it does not use. The internship ends and the job begins.
--
-- Content, not schema: it ships here because the images do too
-- (apps/web/public/projects), and the seed never runs in production. An empty
-- database is left alone, and the seed writes the same rows to it. A project the
-- author already created with one of these slugs is not touched, nor its skills.

WITH added AS (
  INSERT INTO projects (id, slug, title, category, description, tags, repo_url,
                        started_on, sort_order, image_urls, is_featured, is_published)
  SELECT content.*, true, true
    FROM (VALUES
         ('1f72dd52-f349-543c-af94-4561cb82b842'::uuid, 'alfred', '{"pt-BR":"Alfred","en-US":"Alfred"}'::jsonb,
          '{"pt-BR":"Assistente de voz com IA","en-US":"AI voice assistant"}'::jsonb,
          '{"pt-BR":"Assistente de voz que coordena vários agentes de IA em paralelo, cada um no seu projeto, e conta em voz alta o que ficou pronto.\n\n- **Voz na própria máquina:** a ativação, a transcrição e a fala são locais. Só o raciocínio usa a nuvem.\n- **Agentes em paralelo:** cada sessão do Claude Code trabalha em um projeto e em uma git worktree só dela.\n- **Apresentação dos resultados:** a sessão entrega um relatório e os arquivos, que abrem em tela grande quando pedidos.\n- **Seguro por padrão:** o agente principal não tem terminal nem ferramentas de edição.","en-US":"A voice assistant that coordinates several AI agents in parallel, each on its own project, and says out loud what is done.\n\n- **Voice on the machine itself:** wake word, transcription and speech are local. Only the reasoning uses the cloud.\n- **Agents in parallel:** each Claude Code session works on one project, in a git worktree of its own.\n- **Results presented:** a session delivers a report and its files, which open full size on request.\n- **Safe by default:** the main agent has no shell and no editing tools."}'::jsonb,
          '{"pt-BR":["Python","FastAPI","Claude Agent SDK","Whisper","React","Tauri"],"en-US":["Python","FastAPI","Claude Agent SDK","Whisper","React","Tauri"]}'::jsonb,
          'https://github.com/NavesDev/AlfredAgent', '2026-10-01'::date, 0,
          ARRAY['/projects/alfred.webp', '/projects/alfred-2.webp', '/projects/alfred-3.webp']),
         ('c1086cb6-c05f-531c-998e-6711a4bc96ad'::uuid, 'recurve', '{"pt-BR":"Recurve","en-US":"Recurve"}'::jsonb,
          '{"pt-BR":"Cobrança recorrente","en-US":"Recurring billing"}'::jsonb,
          '{"pt-BR":"Motor de cobrança recorrente que reúne planos, assinantes e pagamentos, com um painel para quem opera.\n\n- **Pagamentos pelo Asaas:** os avisos chegam por webhook, e o operador também pode sincronizar manualmente.\n- **Controle de concorrência:** duas alterações no mesmo pagamento não se sobrescrevem.\n- **Permissões por ação:** cada operador só acessa o que a sua permissão libera.\n- **API documentada:** contrato em OpenAPI, com testes unitários e de integração.","en-US":"A recurring billing engine that brings plans, subscribers and payments together, with a panel for its operators.\n\n- **Payments through Asaas:** notices arrive by webhook, and an operator can also synchronize manually.\n- **Concurrency control:** two changes to the same payment do not overwrite each other.\n- **Permissions per action:** each operator reaches only what their permission allows.\n- **A documented API:** an OpenAPI contract, with unit and integration tests."}'::jsonb,
          '{"pt-BR":["Java","Spring Boot","PostgreSQL","Elasticsearch","React"],"en-US":["Java","Spring Boot","PostgreSQL","Elasticsearch","React"]}'::jsonb,
          'https://github.com/NavesDev/recurve', '2026-09-14'::date, 1,
          ARRAY['/projects/recurve.webp', '/projects/recurve-2.webp', '/projects/recurve-3.webp'])
         ) AS content (id, slug, title, category, description, tags, repo_url,
                       started_on, sort_order, image_urls)
   WHERE EXISTS (SELECT 1 FROM projects)
  ON CONFLICT DO NOTHING
  RETURNING id, slug
)
INSERT INTO project_skill (project_id, skill_id, usage_note)
SELECT added.id, skills.id, notes.usage_note
  FROM (VALUES
         ('alfred', 'Python', '{"pt-BR":"Servidor em FastAPI: escuta, transcreve, decide quem atende o pedido e coordena as sessões.","en-US":"A FastAPI server that listens, transcribes, decides who takes the request and coordinates the sessions."}'::jsonb),
         ('alfred', 'Claude Code', '{"pt-BR":"Cada sessão é um agente do Claude Code, aberto e acompanhado pelo Claude Agent SDK.","en-US":"Each session is a Claude Code agent, opened and followed through the Claude Agent SDK."}'::jsonb),
         ('alfred', 'React', '{"pt-BR":"Painel das sessões, dos projetos e dos resultados, usado também pelo aplicativo de desktop.","en-US":"The panel for sessions, projects and results, which the desktop app also uses."}'::jsonb),
         ('alfred', 'TypeScript', '{"pt-BR":"Todo o painel, incluindo os eventos em tempo real que chegam do servidor.","en-US":"The whole panel, including the real-time events that arrive from the server."}'::jsonb),
         ('recurve', 'Java', '{"pt-BR":"Servidor em Spring Boot, dividido em camadas e por funcionalidade.","en-US":"A Spring Boot server, split into layers and by feature."}'::jsonb),
         ('recurve', 'Hibernate', '{"pt-BR":"Mapeamento das entidades e bloqueio otimista nos pagamentos.","en-US":"Entity mapping, and optimistic locking on payments."}'::jsonb),
         ('recurve', 'PostgreSQL', '{"pt-BR":"Banco principal, com o esquema versionado por migrations do Flyway.","en-US":"The main database, with its schema versioned by Flyway migrations."}'::jsonb),
         ('recurve', 'React', '{"pt-BR":"Painel em que os operadores cuidam de planos, assinantes e pagamentos.","en-US":"The panel where operators manage plans, subscribers and payments."}'::jsonb),
         ('recurve', 'JUnit', '{"pt-BR":"Testes unitários e de integração do servidor.","en-US":"Unit and integration tests of the server."}'::jsonb),
         ('recurve', 'Docker', '{"pt-BR":"PostgreSQL e Elasticsearch locais, com Docker Compose.","en-US":"Local PostgreSQL and Elasticsearch, with Docker Compose."}'::jsonb)
       ) AS notes (slug, skill, usage_note)
  JOIN added ON added.slug = notes.slug
  JOIN skills ON skills.name = notes.skill;

UPDATE projects
   SET is_featured = chosen.is_featured,
       sort_order = chosen.sort_order,
       updated_at = now()
  FROM (VALUES ('navi', true, 2), ('orbit-portfolio', false, 3), ('personal-dashboard', false, 4))
    AS chosen (slug, is_featured, sort_order)
 WHERE projects.slug = chosen.slug;

-- Only while it still names RAG, so a text the author has since rewritten stays.
WITH navi AS (
  UPDATE projects
     SET description = '{"pt-BR":"Sistema pessoal com IA que começa pelas finanças: você conversa, e ele registra, busca e organiza os gastos.\n\n- **Chat que age:** o pedido em linguagem natural vira uma ação no banco, como buscar, registrar, editar ou apagar um gasto.\n- **Orçamento por categoria:** o limite de cada categoria aparece ao lado do que já foi gasto.\n- **Monorepo:** o aplicativo, o painel web e a API ficam juntos, com tipos e utilitários compartilhados.","en-US":"A personal AI system that starts with finances: you talk to it, and it records, finds and organizes your expenses.\n\n- **A chat that acts:** a request in plain language becomes an action on the database, such as finding, recording, editing or deleting an expense.\n- **Budgets per category:** each category shows its limit next to what was already spent.\n- **A monorepo:** the app, the web dashboard and the API live together, with shared types and utilities."}'::jsonb,
         tags = '{"pt-BR":["React Native","Expo","Ruby on Rails","PostgreSQL","OpenAI API","Monorepo"],"en-US":["React Native","Expo","Ruby on Rails","PostgreSQL","OpenAI API","Monorepo"]}'::jsonb
   WHERE slug = 'navi' AND tags -> 'en-US' ? 'RAG'
  RETURNING id
), dropped AS (
  DELETE FROM project_skill
   USING navi, skills
   WHERE project_skill.project_id = navi.id
     AND skills.id = project_skill.skill_id
     AND skills.name IN ('Python', 'RAG', 'SQL')
)
INSERT INTO project_skill (project_id, skill_id, usage_note)
SELECT navi.id, skills.id, notes.usage_note
  FROM (VALUES
         ('Ruby on Rails', '{"pt-BR":"API com autenticação, finanças e o chat, que valida e executa as ações pedidas ao modelo.","en-US":"The API: authentication, finances, and the chat, which validates and runs the actions the model asks for."}'::jsonb),
         ('React', '{"pt-BR":"Aplicativo em React Native com Expo e painel web com Vite.","en-US":"The mobile app in React Native with Expo, and the web dashboard with Vite."}'::jsonb),
         ('PostgreSQL', '{"pt-BR":"Guarda usuários, gastos, categorias e orçamentos.","en-US":"Stores users, expenses, categories and budgets."}'::jsonb),
         ('TypeScript', '{"pt-BR":"Camada de interface e os tipos compartilhados entre os pacotes do monorepo.","en-US":"The interface layer and the types shared across the monorepo’s packages."}'::jsonb),
         ('Docker', '{"pt-BR":"Ambiente local com Docker Compose e publicação da API em contêiner.","en-US":"The local environment with Docker Compose, and the API shipped as a container."}'::jsonb),
         ('Git', '{"pt-BR":"Histórico único do monorepo, com commits escopados por módulo.","en-US":"One history for the monorepo, with commits scoped per module."}'::jsonb)
       ) AS notes (skill, usage_note)
  CROSS JOIN navi
  JOIN skills ON skills.name = notes.skill
ON CONFLICT (project_id, skill_id) DO UPDATE SET usage_note = EXCLUDED.usage_note;

-- A skill renders only where it is used, and nothing else used this one.
DELETE FROM skills
 WHERE name = 'RAG'
   AND NOT EXISTS (SELECT 1 FROM project_skill WHERE skill_id = skills.id)
   AND NOT EXISTS (SELECT 1 FROM timeline_entry_skill WHERE skill_id = skills.id);

UPDATE timeline_entries
   SET ended_on = '2026-12-31', updated_at = now()
 WHERE organization = 'Sea Tecnologia' AND started_on = '2025-12-01' AND ended_on IS NULL;

INSERT INTO timeline_entries (id, kind, title, organization, description, started_on, is_featured, is_published)
SELECT '36a22059-38b9-56d5-91e7-79ad9d02991c', 'professional',
       '{"pt-BR":"Desenvolvedor Backend Júnior","en-US":"Junior Backend Developer"}', 'Sea Tecnologia',
       '{"pt-BR":"Contratado depois de um ano de estágio na mesma empresa.","en-US":"Hired after a one-year internship at the same company."}', '2027-01-01', true, true
 WHERE EXISTS (SELECT 1 FROM timeline_entries)
   AND NOT EXISTS (SELECT 1 FROM timeline_entries
                    WHERE organization = 'Sea Tecnologia' AND started_on = '2027-01-01');

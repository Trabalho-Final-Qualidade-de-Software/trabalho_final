CREATE TEMP TABLE seed_tasks (
  email       TEXT,
  category    TEXT,
  title       TEXT,
  description TEXT,
  priority    TEXT,
  due_offset  INTEGER,
  done_offset INTEGER
);

INSERT INTO seed_tasks VALUES
  ('test@email.com', 'Faculdade', 'Entregar relatório de testes', 'Evidências do Playwright e tabela de mapeamento da suíte', 'high', -3, NULL),
  ('test@email.com', 'Faculdade', 'Revisar casos de teste unitários', 'Conferir se mocks e stubs estão documentados no README', 'high', 0, NULL),
  ('test@email.com', 'Faculdade', 'Estudar para a prova de Engenharia de Software', 'Capítulos 4 a 7: requisitos e arquitetura', 'medium', 5, NULL),
  ('test@email.com', 'Faculdade', 'Montar diagrama da arquitetura', 'Camadas controller, service e repository', 'medium', -6, -5),
  ('test@email.com', 'Trabalho', 'Configurar Playwright no pipeline', 'Gravar vídeo só em falha e manter o relatório HTML', 'medium', 2, NULL),
  ('test@email.com', 'Trabalho', 'Atualizar documentação da API', 'Rotas de categorias e códigos de erro', 'low', 9, NULL),
  ('test@email.com', 'Trabalho', 'Corrigir bug do filtro de busca', 'Busca deve ignorar maiúsculas', 'high', -2, -1),
  ('test@email.com', 'Trabalho', 'Responder e-mails do cliente', '', 'low', -1, NULL),
  ('test@email.com', 'Pessoal', 'Renovar matrícula', '', 'medium', 11, NULL),
  ('test@email.com', 'Pessoal', 'Pagar conta de luz', '', 'high', -10, -11),
  ('test@email.com', 'Saúde', 'Agendar consulta no dentista', '', 'low', NULL, NULL),
  ('test@email.com', NULL, 'Ler 20 páginas do livro', 'Hábitos Atômicos, capítulo 3', 'low', NULL, NULL);

INSERT INTO tasks (user_id, category_id, title, description, priority, status, due_date, completed_at)
SELECT u.id,
       c.id,
       s.title,
       s.description,
       s.priority,
       CASE WHEN s.done_offset IS NULL THEN 'pending' ELSE 'done' END,
       CASE WHEN s.due_offset IS NULL THEN NULL
            ELSE date('now', 'localtime', printf('%+d days', s.due_offset)) END,
       CASE WHEN s.done_offset IS NULL THEN NULL
            ELSE strftime('%Y-%m-%dT%H:%M:%fZ', 'now', printf('%+d days', s.done_offset)) END
  FROM seed_tasks s
  JOIN users u ON u.email = s.email
  LEFT JOIN categories c ON c.user_id = u.id AND c.name = s.category;

DROP TABLE seed_tasks;

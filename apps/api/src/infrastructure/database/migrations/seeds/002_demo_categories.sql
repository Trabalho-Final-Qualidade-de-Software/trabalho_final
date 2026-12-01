INSERT OR IGNORE INTO categories (user_id, name, color)
SELECT u.id, c.name, c.color
  FROM users u
  JOIN (
    SELECT 'Faculdade' AS name, 'blue' AS color UNION ALL
    SELECT 'Trabalho',          'sky'           UNION ALL
    SELECT 'Pessoal',           'green'         UNION ALL
    SELECT 'Saúde',             'rose'
  ) c
 WHERE u.email = 'test@email.com';
